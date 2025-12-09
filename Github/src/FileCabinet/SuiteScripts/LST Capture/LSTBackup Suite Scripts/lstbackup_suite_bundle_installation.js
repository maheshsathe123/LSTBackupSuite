/*********************************************************************************************
* Copyright © 2025, Oracle and/or its LST Counsaltacy Pvt. Ltd., All rights reserved.
*
* Name:           LSTBackup suite bundle installation  (lstbackup_suite_bundle_installation.js)
*
* Version:         2.1.0   -   16-Jul-2025  -   MS.     -   Fixed task search error for internalid column.
*
* Author:          LiveStrong Technologies
*
* Purpose:         to create save searches for all custom records and create folder name as "LSTBackup Suite"(if not present)
*
* Script:          customscript_lstbackupsuite_bundle_insta
* Deploy:          customdeploy_lstbackupsuite_bundle_insta
*
* Notes:
*
*********************************************************************************************/
/**
 * @NApiVersion 2.1
 * @NScriptType BundleInstallationScript
 * @NModuleScope SameAccount
 */
define(['N/search', 'N/record', 'N/file', 'N/log', 'N/runtime', 'N/query', 'N/task'], function (search, record, file, log, runtime, query, task) {
    var strdebugTitle ='LSTBackup_suite_bundle_installation';
    function afterInstall() 
    {
        strdebugTitle ='LSTBackup_suite_bundle_installation (afterInstall)';
        var folderName = 'LSTBackup Suite';
        createFileCabinetFolder(folderName);

        //Check if Map reduce is running or not
        var scheduledscriptinstanceSearchObj = search.create({
            type: "scheduledscriptinstance",
            filters:
                [
                    ["script.scriptid", "startswith", "customscript_lstbackupsuite_bundle_mr"],
                    "AND",
                    ["scriptdeployment.scriptid", "startswith", "customdeploy_lstbackupsuite_bundle_mr"],
                    "AND",
                    ["status", "anyof", "PROCESSING", "PENDING"]
                ],
            columns:
                [
                    search.createColumn({ name: "status", label: "Status" }),
                    search.createColumn({ name: "datecreated", label: "Date Created" }),
                    search.createColumn({ name: "taskid", label: "Task ID" })
                ]
        });
        var searchResultCount = scheduledscriptinstanceSearchObj.runPaged().count;
        log.debug("scheduledscriptinstanceSearchObj result count", searchResultCount);
        //if map redice is not running then run it
        if (searchResultCount == 0) 
        {
            try 
            {
                var mrTask = task.create({
                    taskType: task.TaskType.MAP_REDUCE,
                    scriptId: 'customscript_lstbackupsuite_bundle_mr',   
                    deploymentId: 'customdeploy_lstbackupsuite_bundle_mr', 
                    params: {
                    }
                });

                var taskId = mrTask.submit();
                log.debug('Map/Reduce Triggered', 'Task ID: ' + taskId);

            } 
            catch (e) 
            {
                log.error('Error Running Map/Reduce', e.message);
            }
        }
        else 
        {
            log.debug('Map/Reduce already running', 'Task ID: ' + searchResultCount);
        }
    }

   function createFileCabinetFolder(folderName) 
    {
        // Unchanged, keeping your original implementation
        
        var parentFolderId = null;

        var folderSearch = search.create({
            type: search.Type.FOLDER,
            filters: [['name', 'is', folderName]],
            columns: ['internalid']
        });

        var results = folderSearch.run().getRange({ start: 0, end: 1 });
        if (results.length > 0) 
        {
            parentFolderId = results[0].getValue('internalid');
            log.debug('Folder exists with ', 'Folder ID: ' + parentFolderId);
        }
        else 
        {
            var folder = record.create({
                type: record.Type.FOLDER,
                isDynamic: true
            });
            folder.setValue({ fieldId: 'name', value: folderName });
            parentFolderId = folder.save();
            log.debug('Folder Created', 'Folder ID: ' + parentFolderId);
        }

        return parentFolderId;
    }

    return {
        afterInstall: afterInstall
    };
});