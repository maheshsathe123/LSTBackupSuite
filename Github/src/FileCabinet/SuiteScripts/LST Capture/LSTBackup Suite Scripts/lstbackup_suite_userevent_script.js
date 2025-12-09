/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 * @NModuleScope SameAccount
 */
define(['N/record', 'N/search', 'N/error', 'N/format', 'N/ui/serverWidget'], 
function (record, search, error, format, serverWidget) {

    // const FOLDER_SELECT_ID = 'custpage_lst_folder_dropdown';
    // const TARGET_FIELD_ID = 'custrecord_lst_back_conf_file_cab_folder';

   // log.debug('into userevetmt');
    function beforeLoad(context){
        log.debug('into the beforeload');
    }


    // function beforeLoad(scriptContext) {
    //     log.debug('into the beforeload');
    //     const newRecord = scriptContext.newRecord;

    //     // STEP 1: Fetch latest backup log info
    //     try {
    //         const backupLogSearch = search.create({
    //             type: 'customrecord_backup_log',
    //             filters: [],
    //             columns: [
    //                 search.createColumn({ name: 'internalid', sort: search.Sort.DESC }),
    //                 search.createColumn({ name: 'custrecord_bel_backup_date' }),
    //                 search.createColumn({ name: 'custrecord_bel_status' })
    //             ]
    //         });

    //         const searchResult = backupLogSearch.run().getRange({ start: 0, end: 1 });

    //         if (searchResult.length > 0) {
    //             const latestBackupDate = searchResult[0].getValue({ name: 'custrecord_bel_backup_date' });
    //             const latestStatus = searchResult[0].getValue({ name: 'custrecord_bel_status' });

    //             if (latestBackupDate) {
    //                 const parsedDate = format.parse({
    //                     value: latestBackupDate,
    //                     type: format.Type.DATETIME
    //                 });

    //                 newRecord.setValue({
    //                     fieldId: 'custrecord_lst_back_conf_last_run_date',
    //                     value: parsedDate,
    //                     ignoreFieldChange: true
    //                 });
    //             }

    //             if (latestStatus) {
    //                 newRecord.setValue({
    //                     fieldId: 'custrecord_lst_back_conf_status',
    //                     value: latestStatus
    //                 });
    //             }
    //         } else {
    //             log.debug({
    //                 title: 'No Backup Log Records Found',
    //                 details: 'No records found in customrecord_backup_log to update fields.'
    //             });
    //         }

    //     } catch (e) {
    //         log.error({ title: 'Error Updating Fields', details: e.message });
    //     }

    //     // STEP 2: Add Sync Button (only on VIEW)
    //     try {
    //         const form = scriptContext.form;

    //         if (scriptContext.type === scriptContext.UserEventType.VIEW || scriptContext.type === scriptContext.UserEventType.EDIT) {
    //             form.addButton({
    //                 id: 'custpage_trigger_mr_button',
    //                 label: 'Sync now',
    //                 functionName: 'triggerMapReduce'
    //             });

    //             form.clientScriptModulePath = 'SuiteScripts/LST Capture/LSTBackup Suite - Client Script';
    //         }

    //         // STEP 3: Add dynamic folder dropdown (on CREATE/EDIT/COPY)
    //         if (['create', 'edit', 'copy'].includes(scriptContext.type.toLowerCase())) {
    //             const folderSelect = form.addField({
    //                 id: FOLDER_SELECT_ID,
    //                 type: serverWidget.FieldType.SELECT,
    //                 label: 'File Cabinet Folders'
    //             });

    //             folderSelect.isMandatory = true;
    //             folderSelect.addSelectOption({ value: '', text: '-- Select Folder --' });

    //             const hiddenField = form.getField({ id: TARGET_FIELD_ID });
    //             if (hiddenField) {
    //                 hiddenField.updateDisplayType({ displayType: serverWidget.FieldDisplayType.HIDDEN });
    //                 form.insertField({ field: folderSelect, nextfield: TARGET_FIELD_ID });
    //             }

    //             const selectedFolderId = newRecord.getValue({ fieldId: TARGET_FIELD_ID });

    //             getFolderList().forEach(folder => {
    //                 folderSelect.addSelectOption({
    //                     value: folder.id,
    //                     text: folder.name,
    //                     isSelected: folder.id === String(selectedFolderId)
    //                 });
    //             });
    //         }

    //     } catch (e) {
    //         log.error({ title: 'Error in UI Handling', details: e.message });
    //     }
    // }

    // function beforeSubmit(context) {
    //     log.debug('into beforeSubmit');
    //     const deploymentMap = {
    //         'custrecord439': 'customdeploy_lst_backup_all_records_d',
    //         'custrecord441': 'customdeploy_lst_backup_all_records_w',
    //         'custrecord440': 'customdeploy_lst_backup_all_records_m',
    //         'custrecord442': 'customdeploy_lst_backup_all_records_y'
    //     };

    //     try {
    //         const currentRecord = context.newRecord;

    //         // STEP 1: Sync dropdown value to hidden field
    //         const selectedFolder = currentRecord.getValue({ fieldId: FOLDER_SELECT_ID });
    //         if (selectedFolder) {
    //             currentRecord.setValue({
    //                 fieldId: TARGET_FIELD_ID,
    //                 value: selectedFolder
    //             });
    //         }

    //         // STEP 2: Update deployment statuses
    //         for (const fieldId in deploymentMap) {
    //             if (!deploymentMap.hasOwnProperty(fieldId)) continue;

    //             const isChecked = currentRecord.getValue({ fieldId });
    //             const deploymentId = deploymentMap[fieldId];

    //             const deploymentSearch = search.create({
    //                 type: search.Type.SCRIPT_DEPLOYMENT,
    //                 filters: [['scriptid', 'is', deploymentId]],
    //                 columns: ['scriptid', 'internalid']
    //             }).run().getRange({ start: 0, end: 1 });

    //             if (!deploymentSearch.length) {
    //                 log.error({ title: 'Deployment Not Found', details: `Deployment ID: ${deploymentId}` });
    //                 continue;
    //             }

    //             const internalId = deploymentSearch[0].getValue('internalid');
    //             const deploymentRecord = record.load({
    //                 type: record.Type.SCRIPT_DEPLOYMENT,
    //                 id: internalId,
    //                 isDynamic: false
    //             });

    //             const newStatus = isChecked ? 'SCHEDULED' : 'NOTSCHEDULED';
    //             deploymentRecord.setValue({ fieldId: 'status', value: newStatus });

    //             deploymentRecord.save({ ignoreMandatoryFields: true });

    //             log.debug({
    //                 title: 'Updated Deployment',
    //                 details: `Deployment ID: ${deploymentId}, New Status: ${newStatus}`
    //             });
    //         }

    //     } catch (e) {
    //         log.error({ title: 'Error in beforeSubmit', details: e });
    //     }
    // }

    // function getFolderList() {
    //     const folders = [];
    //     try {
    //         const folderSearch = search.create({
    //             type: 'folder',
    //             filters: [['isinactive', 'is', 'F']],
    //             columns: ['internalid', 'name']
    //         });

    //         const searchResults = getSearchResults(folderSearch);
    //         for (const result of searchResults) {
    //             folders.push({
    //                 id: result.getValue({ name: 'internalid' }),
    //                 name: result.getValue({ name: 'name' })
    //             });
    //         }
    //     } catch (e) {
    //         log.error({ title: 'getFolderList Error', details: e });
    //     }
    //     return folders;
    // }

    function getSearchResults(nSearch) {
        try {
            const resultset = nSearch.run();
            const results = [];
            let index = 0;
            let slice;

            do {
                slice = resultset.getRange({ start: index, end: index + 1000 });
                results.push(...slice);
                index += 1000;
            } while (slice.length === 1000);

            return results;
        } catch (err) {
            log.error({ title: 'getSearchResults Error', details: err });
            return [];
        }
    }

    return {
        beforeLoad : beforeLoad
        // beforeSubmit: beforeSubmit
    };
});
