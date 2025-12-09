/*********************************************************************************************
 * Copyright © 2025, Oracle and/or its LST Consultancy Pvt. Ltd., All rights reserved.
 *
 * Name:           lstbackup_suite_functions_cs    (lstbackup_suite_functions_cs.js)
 *
 * Version:         2.1.0   -   29-Jul-2025  -   MS.     -   Initial development.
 *
 * Author:          LiveStrong Technologies
 *
 * Purpose:         Helper functions for Client Script, in which added all functions that are used in the client script.
 *
 *********************************************************************************************/
/**
 * @NApiVersion 2.1
 * @NModuleScope SameAccount
 */
define(['N/search', 'N/url', 'N/https', 'N/ui/dialog', './lstbackup_suite_constants'],
    function (search, url, https, dialog, constants) {
        var strDebugTitle = 'LST_backup_configuration_cs';
        //allow to check only one checkbox at time, update record type field from custom record type field, update save search field
        function fieldChanged(scriptContext) 
        {
            strDebugTitle = 'LST_backup_configuration_cs(fieldChanged)';
            const currentRecord = scriptContext.currentRecord;
            const fieldId = scriptContext.fieldId;

             //allow to check only one checkbox at time, 
            if (fieldId in constants.CHECKBOX_FIELDS) 
            {
                const isChecked = currentRecord.getValue({ fieldId });
                log.audit({ title: strDebugTitle, details: 'Checkbox field changed: ' + fieldId + ', isChecked: ' + isChecked });
                if (isChecked) 
                {
                    for (const key in constants.CHECKBOX_FIELDS) 
                    {
                        if (key !== fieldId) 
                        {
                            currentRecord.setValue({ fieldId: key, value: false, ignoreFieldChange: true });
                        }
                    }
                }
                return;
            }
            // call handlefieldchange function to update record type field from custom record type field 
            try 
            {
                handleFieldChange(scriptContext);
            } 
            catch (e) 
            {
                log.error({ title: strDebugTitle + ' error ', details: e.message });
            }

             //update save search field
            if (scriptContext.sublistId === constants.SUBLIST_ID &&(fieldId === constants.RECORD_TYPE_FIELD || fieldId === constants.SUB_RECORD_TYPE_FIELD)) 
            {
                try 
                {
                    const line = currentRecord.getCurrentSublistIndex({ sublistId: constants.SUBLIST_ID });
                    const lineCount = currentRecord.getLineCount({ sublistId: constants.SUBLIST_ID });
                    log.debug({ title: strDebugTitle, details: 'linecount : ' + lineCount });
                    if (lineCount < 0) 
                    {
                        log.error({ title: strDebugTitle + ' error ', details: 'No lines available in sublist' });
                        return;
                    }

                    const recordTypeValue = currentRecord.getCurrentSublistValue({ sublistId: constants.SUBLIST_ID, fieldId: constants.RECORD_TYPE_FIELD });
                    const sublistField = currentRecord.getSublistField({ sublistId: constants.SUBLIST_ID, fieldId: constants.SUB_RECORD_TYPE_FIELD, line });
                    const subRecordTypeText = currentRecord.getCurrentSublistText({ sublistId: constants.SUBLIST_ID, fieldId: constants.SUB_RECORD_TYPE_FIELD });
                    sublistField.isDisabled = (recordTypeValue !== "-30");
                    
                     // If the sub record type is not selected, it will show an alert to select a sub record type
                    if (fieldId === constants.RECORD_TYPE_FIELD && recordTypeValue === "-30") 
                    {
                        if (!subRecordTypeText)
                        {
                            // dialog.alert({
                            //     title: 'Action Required',
                            //     message: 'Please select a Sub-Record Type before proceeding.'
                            // });
                            return; // Exit to allow user to set subRecordType
                        }
                        processSubRecordType(currentRecord, subRecordTypeText);
                    } 
                    // If the sub record type is selected, it will update the save search
                    else if (fieldId === constants.SUB_RECORD_TYPE_FIELD && recordTypeValue === "-30" && subRecordTypeText) 
                    {
                        processSubRecordType(currentRecord, subRecordTypeText);
                    }
                     // If the record type is not transaction, it will update the save search with the record
                    else if (fieldId === constants.RECORD_TYPE_FIELD && recordTypeValue !== "-30") 
                    {
                        const recordTypeText = currentRecord.getCurrentSublistText({ sublistId: constants.SUBLIST_ID, fieldId: constants.CUSTOM_FIELD_ID });
                        log.audit({ title: strDebugTitle, details: 'Record Type Text: ' + recordTypeText });
                        const savesearchtitle = "LSTBackup Suite - " + recordTypeText;
                        log.debug({ title: strDebugTitle, details: "RecordTypeCheck: " + savesearchtitle });
                        const allSavedSearch = getSearch(savesearchtitle);
                        log.debug({ title: strDebugTitle, details: "allSavedSearch: " + JSON.stringify(allSavedSearch) });
                        if (allSavedSearch?.length)
                        {
                            currentRecord.setCurrentSublistValue({sublistId: constants.SUBLIST_ID, fieldId: constants.SAVE_SEARCH_FIELD, value: allSavedSearch[0].id, forceSyncSourcing: true });
                            currentRecord.commitLine({ sublistId: constants.SUBLIST_ID });
                        }
                    }
                } 
                catch (e)
                {
                    log.error('Error in fieldChanged', { message: e.message, name: e.name, stack: e.stack});
                }
            }

        }

        // Disable transaction sub record type field if record type is not transaction
        function lineInit(scriptContext) 
        {
            strDebugTitle = 'LST_backup_configuration_cs(lineInit)';
            const currentRec = scriptContext.currentRecord;
            try 
            {
                const line = currentRec.getCurrentSublistIndex({ sublistId: constants.SUBLIST_ID });
                const recordTypeValue = currentRec.getCurrentSublistValue({ sublistId: constants.SUBLIST_ID, fieldId: constants.RECORD_TYPE_FIELD });
                const sublistField = currentRec.getSublistField({ sublistId: constants.SUBLIST_ID, fieldId: constants.SUB_RECORD_TYPE_FIELD, line });
                sublistField.isDisabled = (recordTypeValue !== "-30");
                log.debug({ title: strDebugTitle, details: 'Line ' + line + ': subRecordType field disabled = ' + sublistField.isDisabled });
            }
            catch (error) 
            {
                log.error({ title: strDebugTitle + ' error', details: 'Error in lineInit: ' + error.message });
            }
        }

        // Process the sub record type and update save search field
        function processSubRecordType(currentRecord, subRecordTypeText) 
        {
            strDebugTitle = 'LST_backup_configuration_cs(processSubRecordType)';
            const searchTitle = "LSTBackup Suite - " + subRecordTypeText;
            log.debug({ title: strDebugTitle, details: "SaveSearch Of Transaction: " + searchTitle });
            const allSavedSearch = getSearch(searchTitle);
            log.debug({ title: strDebugTitle, details: "Search Results" + allSavedSearch });
            if (allSavedSearch?.length) 
            {
                currentRecord.setCurrentSublistValue({ sublistId: constants.SUBLIST_ID, fieldId: constants.SAVE_SEARCH_FIELD, value: allSavedSearch[0].id, forceSyncSourcing: true});
                currentRecord.commitLine({ sublistId: constants.SUBLIST_ID });
            }
        }

        // Get the saved search based on the title
        function getSearch(searchTitle) 
        {
            strDebugTitle = 'LST_backup_configuration_cs (getSearch)';
            if (!searchTitle) 
            {
                log.error({ title: strDebugTitle + ' error', details: 'searchType is invalid or empty' });
                return null;
            }
            try 
            {
                const savedsearchSearchObj = search.create({
                    type: "savedsearch",
                    filters:
                        [
                            ["titletext", "is", searchTitle],
                            "AND",
                            ["public", "is", "T"]
                        ],
                    columns:
                        [
                            search.createColumn({ name: "title", label: "Title" }),
                            search.createColumn({ name: "internalid", label: "ID" }),
                            search.createColumn({ name: "recordtype", label: "Type" })
                        ]
                });
                const results = [];
                savedsearchSearchObj.run().each(result => 
                {
                    results.push({
                        id: result.getValue("internalid"),
                        title: result.getValue("title"),
                        type: result.getValue("recordtype")
                    });
                    return true;
                });
                return results;
            } 
            catch (e) 
            {
                log.error({ title: strDebugTitle + ' error', details: e.message });
                return null;
            }
        }

        // Handle field change to update record type field from custom record type field
        function handleFieldChange(scriptContext) 
        {
            strDebugTitle = 'LST_backup_configuration_cs (handleFieldChange)';
            try 
            {
                const currentRec = scriptContext.currentRecord;
                const fieldname = scriptContext.fieldId;
                if (fieldname === constants.CUSTOM_FIELD_ID) 
                {
                    const lineNum = currentRec.getCurrentSublistIndex({ sublistId: constants.SUBLIST_ID });
                    const selectedValue = currentRec.getCurrentSublistValue({ sublistId: constants.SUBLIST_ID, fieldId: constants.CUSTOM_FIELD_ID, line: lineNum });
                    currentRec.setCurrentSublistValue({ sublistId: constants.SUBLIST_ID, fieldId: constants.RECORD_TYPE_FIELD, value: selectedValue, line: lineNum });
                }
                return true;
            } 
            catch (e) 
            {
                log.error({ title: strDebugTitle + ' Error ', details: e.toString() });
                return true;
            }
        }

        // Trigger Map/Reduce script to process the data,  It will get the record ID from the URL and call the suitelet to trigger the Map/Reduce script
        function triggerMapReduce() 
        {
            strDebugTitle = 'LST_backup_configuration_cs (triggerMapReduce)';
           log.audit({ title: strDebugTitle, details: ' an triggerMapReduce function called' });
            try 
            {
                const recordId = getParameterFromURL(window.location.href, 'id');
                if (!recordId) 
                {
                    log.error({ title: strDebugTitle + ' error ', details: 'Unable to retrieve record ID from URL.' });
                }
                const suiteletUrl = url.resolveScript({
                    scriptId: constants.SUITELET_SCRIPT_ID,
                    deploymentId: constants.SUITELET_DEPLOYMENT_ID,
                    params: { recordId, action: 'trigger' }
                });
                https.get.promise({
                    url: suiteletUrl
                }).then(function (response) {
                    window.location.reload();
                }).catch(function (error) {
                    alert('Error to processing the data ' + error.message);
                });
            } 
            catch (e) 
            {
                alert('Error: ' + e.message);
            }
        }

        //use this function is used to refresh the page after clicling on refresh button, it will get the record ID from the URL and call the suitelet to check the status of the Map/Reduce script and reload the page to reflect the changes
        function pagerefresh() 
        {
            strDebugTitle = 'LST_backup_configuration_cs (pagerefresh)';
            try 
            {
                const recordId = getParameterFromURL(window.location.href, 'id');
                if (!recordId) 
                {
                    log.error({ title: strDebugTitle + ' error ', details: 'Unable to retrieve record ID from URL.' });
                    return;
                }
                const suiteletUrl = url.resolveScript({
                    scriptId: constants.SUITELET_SCRIPT_ID,
                    deploymentId: constants.SUITELET_DEPLOYMENT_ID,
                    params: { recordId, action: 'checkStatus' }
                });
                https.get.promise({
                    url: suiteletUrl
                }).then(function (response) {
                    window.location.reload();
                }).catch(function (error) {
                    log.error({ title: strDebugTitle + ' error ', details: 'Error refreshing page: ' + error.message });
                    alert('error to process the data')
                });

            } 
            catch (e) 
            {
                log.error({ title: strDebugTitle + ' error ', details: 'Error in pagerefresh: ' + e.message });
            }
        }

        // Function to get a parameter value from the URL
        function getParameterFromURL(url, name) 
        {
            strDebugTitle = 'LST_backup_configuration_cs (getParameterFromURL)';
            name = name.replace(/[\[\]]/g, '\\$&');
            const regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)');
            const results = regex.exec(url);
            if (!results) return null;
            if (!results[2]) return '';
            return decodeURIComponent(results[2].replace(/\+/g, ' '));
        }

        return {
            fieldChanged,
            lineInit,
            triggerMapReduce,
            pagerefresh
        };
    });