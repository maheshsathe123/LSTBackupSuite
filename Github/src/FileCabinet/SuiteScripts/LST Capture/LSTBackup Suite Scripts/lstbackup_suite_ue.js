/*********************************************************************************************
 * Copyright © 2025, Oracle and/or its LST Consultancy Pvt. Ltd., All rights reserved.
 *
 * Name:            LSTBackup Suite _ ue    (lstbackup_suite_ue.js)
 *
 * Version:         2.1.0   -   14-Jul-2025  -   MS.     -   Initial development.
 *
 * Author:          LiveStrong Technologies
 *
 * Purpose:         Main UserEventScript to set fields on LSTBackup Suite-Configuration record, 
 *                  add Sync Now button, add dynamic folder dropdown, update deployment status, 
 *                  and disable Sync Now button when Map/Reduce task is running.
 *
 * Script:          customscript_lstbackupsuite_userevent
 * Deploy:          customdeploy_lstbackupsuite_userevent
 *
 *********************************************************************************************/
/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 * @NModuleScope SameAccount
 */
define(['N/record', 'N/search', 'N/error', 'N/format', 'N/ui/serverWidget', 'N/task', 'N/query', './lstbackup_suite_constants', './lstbackup_suite_functions_ue.js'],
    function (record, search, error, format, serverWidget, task, query, constants, functions) {
        function beforeLoad(scriptContext) 
        {
            let strDebugTitle = `${constants.STR_DEBUG_TITLE} (beforeLoad)`;
            const newRecord = scriptContext.newRecord;
            log.debug({ title: strDebugTitle, details: `Context type: ${scriptContext.type}, Record ID: ${newRecord.id || 'New Record'}` });


            //shedule status
            var sheduleStatus = newRecord.getValue({ fieldId: constants.SCHEDULE_STATUS_FIELD });
            log.debug({ title: "aa"+strDebugTitle, details: `sheduleStatus: ${sheduleStatus}` });
            if(sheduleStatus == "1")
            {
              var complPerc =  newRecord.setValue({ fieldId: constants.PERCENT_COMPLETE_FIELD, value: "100", ignoreFieldChange: true });
                log.audit({ title: "aaa111"+strDebugTitle, details: 'sheduleStatus: Synced'+ "complete percent : "+ complPerc});
            }
            // Add custom select field to the sublist
            try 
            {
                functions.addColumnField(scriptContext);
            } 
            catch (e) 
            {
                log.error({ title: strDebugTitle + ' Error', details: 'Failed to execute addColumnField: ' + e.toString() });
            }

            // STEP 1: Fetch latest backup log info
            try 
            {
                const backupLogSearch = search.create({
                    type: constants.BACKUP_LOG_RECORD_TYPE,
                    filters: [],
                    columns: 
                    [
                        search.createColumn({ name: 'internalid', sort: search.Sort.DESC }),
                        search.createColumn({ name: constants.BACKUP_DATE_FIELD }),
                        search.createColumn({ name: constants.BACKUP_STATUS_FIELD })
                    ]
                });

                const searchResult = backupLogSearch.run().getRange({ start: 0, end: 1 });

                if (searchResult.length > 0) 
                {
                    const latestBackupDate = searchResult[0].getValue({ name: constants.BACKUP_DATE_FIELD });
                    log.audit({ title: strDebugTitle, details: 'Latest backup date: ' + latestBackupDate });
                    const latestStatus = searchResult[0].getValue({ name: constants.BACKUP_STATUS_FIELD });

                    if (latestBackupDate) 
                    {
                        const parsedDate = format.parse({ value: latestBackupDate, type: format.Type.DATETIME });
                        log.audit({ title: strDebugTitle, details: 'Parsed latest backup date: ' + parsedDate });
                        newRecord.setValue({ fieldId: constants.LAST_RUN_DATE_FIELD, value: parsedDate, ignoreFieldChange: true });
                    }

                    if (latestStatus) 
                    {
                        newRecord.setValue({ fieldId: constants.STATUS_FIELD, value: latestStatus });
                    }
                } 
                else 
                {
                    log.debug({ title: strDebugTitle, details: 'No records found in customrecord_backup_log to update fields.' });
                }
            } catch (e) {
                log.error({ title: strDebugTitle + ' Error', details: `Error fetching backup log: ${e.message}` });
            }

            // STEP 2: Add Sync Button (only on VIEW or EDIT) and check Map/Reduce task status
            try {
                const form = scriptContext.form;
                log.debug({ title: strDebugTitle, details: `Form object available: ${!!form}` });

                // Check if Map/Reduce task is running
                let isTaskRunning = false;
                try 
                {
                    const taskSearch = search.create({
                        type: 'scheduledscriptinstance',
                        filters: 
                        [
                            ["script.scriptid", "is", constants.MAP_REDUCE_SCRIPT_ID],
                            "AND",
                            ["status", "anyof", "PENDING", "PROCESSING"]
                        ],
                        columns: 
                        [
                            search.createColumn({ name: "taskid", label: "Task ID" }),
                            search.createColumn({ name: "status", label: "Status" }),
                            search.createColumn({ name: "datecreated", label: "Date Created" }),
                            search.createColumn({ name: 'percentcomplete', label: 'Percent Complete' })
                        ]
                    });

                    const taskResults = taskSearch.run().getRange({ start: 0, end: 1 });
                    isTaskRunning = taskResults.length > 0;
                    if (isTaskRunning) 
                    {
                        const taskId = taskResults[0].getValue('taskid');
                        const taskStatus = task.checkStatus({ taskId: taskId });
                        log.debug({  title: strDebugTitle, details: 'Task Status Details: ' + JSON.stringify({ status: taskStatus.status, stage: taskStatus.stage, percentage: taskStatus.getPercentageCompleted()  }) });

                        let percentComplete = taskStatus.getPercentageCompleted();
                        let percentCompleted = percentComplete + '%';
                        if (taskStatus.stage === 'SUMMARIZE') 
                        {
                            percentCompleted = '100%';
                        }
                        log.debug({ title: strDebugTitle, details: 'Percentage completed: ' + percentCompleted });
                        log.debug({ title: strDebugTitle, details: `Task running detected: Status=${taskResults[0].getValue('status')}, Task ID=${taskResults[0].getValue('taskid')}, Date Created=${taskResults[0].getValue('datecreated')}` });
                    } 
                    else 
                    {
                        log.debug({ title: strDebugTitle, details: `No running Map/Reduce tasks found for ${constants.MAP_REDUCE_DEPLOYMENT_ID}` });
                    }
                } 
                catch (e) 
                {
                    log.error({ title: strDebugTitle + ' Task Check Error', details: `Error checking task status: ${e.message}` });
                    isTaskRunning = false; // Fallback to false to avoid blocking button unnecessarily
                }

                // Add Sync Now button and refresh logic
                if (scriptContext.type === scriptContext.UserEventType.VIEW || scriptContext.type === scriptContext.UserEventType.EDIT) 
                {
                    log.debug({ title: strDebugTitle, details: `Adding Sync Now button, isTaskRunning: ${isTaskRunning}` });
                    const syncButton = form.addButton({ id: constants.SYNC_BUTTON_ID, label: 'Sync Now', functionName: 'triggerMapReduce' });
                    syncButton.isDisabled = isTaskRunning;
                    if (isTaskRunning) 
                    {
                        form.addButton({ id: constants.REFRESH_BUTTON_ID, label: 'Refresh', functionName: 'pagerefresh' });
                    }
                    form.clientScriptModulePath = constants.CLIENT_SCRIPT_PATH;
                    log.debug({ title: strDebugTitle, details: `Sync Now button added, disabled: ${syncButton.isDisabled}` });
                } else 
                {
                    log.debug({ title: strDebugTitle, details: `Button not added, context type: ${scriptContext.type}` });
                }

                // STEP 3: Add dynamic folder dropdown (on CREATE/EDIT/COPY)
                if (['create', 'edit', 'copy'].includes(scriptContext.type.toLowerCase())) 
                {
                    const folderSelect = form.addField({ id: constants.FOLDER_SELECT_ID, type: serverWidget.FieldType.SELECT, label: 'File Cabinet Folders' });
                    folderSelect.setHelpText({ help: "Select the destination folder in the File Cabinet where the generated CSV file will be saved." });
                    folderSelect.isMandatory = true;
                    folderSelect.addSelectOption({ value: '', text: '-- Select Folder --' });
                    const hiddenField = form.getField({ id: constants.TARGET_FIELD_ID });
                    if (hiddenField) 
                    {
                        hiddenField.updateDisplayType({ displayType: serverWidget.FieldDisplayType.HIDDEN });
                        form.insertField({ field: folderSelect, nextfield: constants.TARGET_FIELD_ID });
                    }
                    const selectedFolderId = newRecord.getValue({ fieldId: constants.TARGET_FIELD_ID });
                    const folderList = functions.getFolderList();
                    let defaultFolderId = '';

                    // Find the default folder 'LSTBackup Suite'
                    folderList.forEach(folder => 
                    {
                        if (folder.name === constants.DEFAULT_FOLDER_NAME) 
                        {
                            defaultFolderId = folder.id;
                        }
                        folderSelect.addSelectOption({ value: folder.id, text: folder.name, isSelected: folder.id === String(selectedFolderId) || (!selectedFolderId && folder.name === constants.DEFAULT_FOLDER_NAME) });
                    });

                    // Set the default folder on the record if none is selected (for CREATE/COPY)
                    if (!selectedFolderId && defaultFolderId && scriptContext.type.toLowerCase() !== 'edit') 
                    {
                        newRecord.setValue({ fieldId: constants.TARGET_FIELD_ID, value: defaultFolderId });
                    }
                }
            } catch (e) {
                log.error({ title: strDebugTitle + ' Error', details: `Error in beforeLoad: ${e.message}` });
            }
        }

        function beforeSubmit(context) 
        {
            let strDebugTitle = `${constants.STR_DEBUG_TITLE} (beforeSubmit)`;
            try 
            {
                const currentRecord = context.newRecord;
                const recordid= currentRecord.id || context.newRecord.id || context.newRecord.getValue({ fieldId: 'id' });

                // STEP 1: Sync dropdown value to hidden field
                const selectedFolder = currentRecord.getValue({ fieldId: constants.FOLDER_SELECT_ID });
                if (selectedFolder) 
                {
                    currentRecord.setValue({ fieldId: constants.TARGET_FIELD_ID, value: selectedFolder });
                }

                // STEP 2: Update deployment statuses
                if (context.type === context.UserEventType.CREATE || context.type === context.UserEventType.EDIT) 
                {                
                    for (const fieldId in constants.DEPLOYMENT_MAP) 
                    {
                        if (!constants.DEPLOYMENT_MAP.hasOwnProperty(fieldId)) continue;

                        const isChecked = currentRecord.getValue({ fieldId });
                        log.audit({
                            title: strDebugTitle,
                            details: 'aaaaaa'+JSON.stringify({
                                fieldId: fieldId,
                                checked: isChecked,
                                recordId: recordid
                            })
                        });
                        // if(isChecked)
                        // {
                            const deploymentId = constants.DEPLOYMENT_MAP[fieldId];
                            log.audit({ title: strDebugTitle, details: `a Deployment ID: ${deploymentId}, for record ID : ` });

                            const deploymentSearch = search.create({
                                type: search.Type.SCRIPT_DEPLOYMENT,
                                filters: [['scriptid', 'is', deploymentId]],
                                columns: ['scriptid', 'internalid']
                            }).run().getRange({ start: 0, end: 1 });

                            if (!deploymentSearch.length) 
                            {
                                log.error({ title: strDebugTitle + ' error Deployment Not Found', details: `Deployment ID: ${deploymentId}` });
                                continue;
                            }

                            const internalId = deploymentSearch[0].getValue('internalid');
                            const deploymentRecord = record.load({ type: record.Type.SCRIPT_DEPLOYMENT, id: internalId, isDynamic: true });
                            // log.audit({ title: strDebugTitle, details: `aaa Deployment Record: ${JSON.stringify(deploymentRecord)}` });
                            const newStatus = isChecked ? 'SCHEDULED' : 'NOTSCHEDULED';
                            log.audit({ title: strDebugTitle, details: `a Deployment Record ID: ${internalId}, New Status: ${newStatus}` });
                            deploymentRecord.setValue({ fieldId: 'status', value: newStatus });
                            deploymentRecord.save({ ignoreMandatoryFields: true });

                            log.debug({ title: strDebugTitle, details: `Deployment ID: ${deploymentId} New Status: ${newStatus}` });
                        // }
                    }
                }
            } 
            catch (e) 
            {
                log.error({ title: strDebugTitle + ' Error', details: `Error in beforeSubmit: ${e.message}` });
            }
        }

        return {
            beforeLoad,
            beforeSubmit
        };
    });