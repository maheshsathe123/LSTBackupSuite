    /*********************************************************************************************
     * Copyright © 2025, Oracle and/or its LST Consultancy Pvt. Ltd., All rights reserved.
     *
     * Name:            lstbackup_suite_functions_ue (lstbackup_suite_functions_ue.js)
     *
     * Version:         2.1.0   -   30-Jul-2025  -   MS.     -   Initial development.
     *
     * Author:          LiveStrong Technologies
     *
     * Purpose:         Helper functions for the LStBackup Suite UserEventScript.
     *
     *********************************************************************************************/
    /**
     * @NApiVersion 2.1
     * @NModuleScope SameAccount
     */
    define(['N/search', 'N/ui/serverWidget', './lstbackup_suite_constants'],
        function (search, serverWidget, constants) {
            function getFolderList() 
            {
                let strDebugTitle = `${constants.STR_DEBUG_TITLE} (getFolderList)`;
                const folders = [];
                try 
                {
                    const folderSearch = search.create({
                        type: 'folder',
                        filters: [
                            ['isinactive', 'is', 'F'],
                            'AND',
                            ['parent', 'anyof', '@NONE@']
                        ],
                        columns: ['internalid', 'name']
                    });

                    const searchResults = getSearchResults(folderSearch);
                    for (const result of searchResults) 
                    {
                        folders.push({ id: result.getValue({ name: 'internalid' }), name: result.getValue({ name: 'name' }) });
                    }
                } 
                catch (e) 
                {
                    log.error({ title: strDebugTitle + ' Error', details: `Error in getFolderList: ${e.message}` });
                }
                return folders;
            }

            function getSearchResults(nSearch) 
            {
                let strDebugTitle = `${constants.STR_DEBUG_TITLE} (getSearchResults)`;
                try 
                {
                    const resultset = nSearch.run();
                    const results = [];
                    let index = 0;
                    let slice;

                    do 
                    {
                        slice = resultset.getRange({ start: index, end: index + 1000 });
                        results.push(...slice);
                        index += 1000;
                    } while (slice.length === 1000);

                    return results;
                } 
                catch (err) 
                {
                    log.error({ title: strDebugTitle + ' Error', details: `Error in getSearchResults: ${err.message}` });
                    return [];
                }
            }

            function addColumnField(context) 
            {
                let strDebugTitle = `${constants.STR_DEBUG_TITLE} (addColumnField)`;
                const currentRecord = context.newRecord;
                try 
                {
                    log.debug({ title: strDebugTitle, details: 'Context Type: ' + context.type + ', Record Type: ' + context.newRecord.type + ', Record ID: ' + (context.newRecord.id || 'N/A') });

                    if ([context.UserEventType.CREATE, context.UserEventType.EDIT, context.UserEventType.VIEW].indexOf(context.type) !== -1) 
                    {
                        const form = context.form;

                        if (!form) 
                        {
                            log.error({ title: strDebugTitle + ' error', details: 'Context.form is undefined or null.' });
                            return;
                        }

                        const sublist = form.getSublist({ id: constants.SUBLIST_ID });
                        const lineCount = currentRecord.getLineCount({ sublistId: constants.SUBLIST_ID });
                        log.audit({ title: strDebugTitle, details: 'Line count in sublist ' + constants.SUBLIST_ID + ': ' + lineCount });

                        if (!sublist) 
                        {
                            log.error({ title: strDebugTitle + ' error Sublist Not Found', details: 'The specified sublist (' + constants.SUBLIST_ID + ') does not exist on this form for record customrecord_lstbackupsuiteconfiguration.' });
                            return;
                        }

                        log.debug({ title: strDebugTitle, details: 'Sublist ID: ' + constants.SUBLIST_ID + ' is accessible.' });

                        let field;
                        try 
                        {
                             field = sublist.addField({ id: constants.FIELD_ID_UNIQUE, type: serverWidget.FieldType.SELECT, label: 'Record Type' });
                             field.isMandatory = true;
                        } 
                        catch (e)
                        {
                            log.debug({ title: strDebugTitle + ' Error Adding Field', details: 'Error adding field ' + constants.FIELD_ID_UNIQUE });
                        }
                        
                        if (!field) 
                        {
                            log.debug({ title: strDebugTitle + ' error Adding Field', details: 'Failed to add field ' + constants.FIELD_ID_UNIQUE + ' to sublist ' + constants.SUBLIST_ID });
                            return;
                        }

                        try 
                        {
                            sublist.insertField({ field: field, isBefore: true, nextfield: constants.SUBRECORD_TYPE_FIELD });
                            log.debug({ title: strDebugTitle, details: 'Field ' + constants.FIELD_ID_UNIQUE + ' inserted before ' + constants.SUBRECORD_TYPE_FIELD });
                        } 
                        catch (e) 
                        {
                            log.error({ title: strDebugTitle + ' Error', details: 'Error positioning field ' + constants.FIELD_ID_UNIQUE + ': ' + e.toString() });
                            return;
                        }

                        const sourceField = sublist.getField({ id: constants.FIELD_ID });
                        if (!sourceField) 
                        {
                            log.error({ title: strDebugTitle + ' error', details: 'Field ' + constants.FIELD_ID + ' does not exist in sublist ' + constants.SUBLIST_ID });
                            return;
                        }

                        // Verify source field and populate options
                        var filteredOptions;
                        if (sourceField.type === 'select') 
                        {
                            const selectOptions = sourceField.getSelectOptions();
                            log.debug({ title: strDebugTitle, details: 'Options for ' + constants.FIELD_ID + ': ' + JSON.stringify(selectOptions) });

                            filteredOptions = selectOptions.filter(function (option) 
                            {
                                return constants.EXCLUDED_OPTIONS.indexOf(option.text) === -1;
                            });
                            log.debug({ title: strDebugTitle, details: 'Filtered options count: ' + filteredOptions.length });

                            field.addSelectOption({ value: '', text: '' });

                            filteredOptions.forEach(function (option) 
                            {
                                field.addSelectOption({ value: option.value, text: option.text });
                            });
                            log.debug({ title: strDebugTitle, details: 'Added ' + filteredOptions.length + ' options to field ' + constants.FIELD_ID_UNIQUE });
                        } 
                        else 
                        {
                            log.error({ title: strDebugTitle + ' error Field Type Mismatch', details: 'Field ' + constants.FIELD_ID + ' is not a select field. Type: ' + sourceField.type });
                            field.addSelectOption({ value: '', text: 'No Options Available' });
                        }

                        try 
                        {
                            log.debug({ title: strDebugTitle, details: 'Line count in sublist ' + constants.SUBLIST_ID + ': ' + lineCount });

                            for (let i = 0; i < lineCount; i++) 
                            {
                                const sourceValue = currentRecord.getSublistValue({
                                    sublistId: constants.SUBLIST_ID,
                                    fieldId: constants.FIELD_ID,
                                    line: i
                                });
                                if (sourceValue) 
                                {
                                    const isValidOption = filteredOptions.some(function (option) 
                                    {
                                        return option.value === sourceValue;
                                    });

                                    if (isValidOption) 
                                    {
                                        currentRecord.setSublistValue({ sublistId: constants.SUBLIST_ID, fieldId: constants.FIELD_ID_UNIQUE, line: i, value: sourceValue });
                                        log.debug({ title: strDebugTitle, details: 'Set value for line ' + i + ': ' + sourceValue });
                                    } else 
                                    {
                                        log.debug({ title: strDebugTitle, details: 'Line ' + i + ': Value ' + sourceValue + ' not in filtered options, skipping.' });
                                    }
                                } 
                                else 
                                {
                                    log.debug({ title: strDebugTitle, details: 'Line ' + i + ': No value found for ' + constants.FIELD_ID });
                                }
                            }
                        } 
                        catch (e) 
                        {
                            log.error({ title: strDebugTitle + ' Error Setting Sublist Values', details: 'Error setting value for ' + constants.FIELD_ID_UNIQUE + ': ' + e.toString() });
                        }
                        sourceField.updateDisplayType({ displayType: serverWidget.FieldDisplayType.HIDDEN });
                        log.debug({ title: strDebugTitle, details: 'Source field ' + constants.FIELD_ID + ' hidden.' });
                    } else 
                    {
                        log.debug({ title: strDebugTitle, details: 'Script not executed for context: ' + context.type });
                    }
                } catch (e) 
                {
                    log.error({ title: strDebugTitle + ' Error in addColumnField', details: e.toString() });
                }
            }

            return {
                getFolderList,
                getSearchResults,
                addColumnField
            };
        });