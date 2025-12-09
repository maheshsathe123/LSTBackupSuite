/*********************************************************************************************
 * Copyright © 2025, Oracle and/or its LST Consultancy Pvt. Ltd., All rights reserved.
 *
 * Name:            LSTBackup Suite - map_reduce  (lstbackup_suite_map_reduce.js)
 *
 * Version:         2.1.0   -   07-Jul-2025  -   MS.     -   Initial development.
 *
 * Author:          LiveStrong Technologies
 *
 * Purpose:         Main Map/Reduce script to get saved searches from LSTBackup Suite - Configuration record,
 *                  convert them into CSV as backup, and save into File Cabinet.
 *
 * Script:          customscript_lstbackupsuite_map_reduce
 * Deploy:          customdeploy_lstbackupsuite_single
 * Deploy:          customdeploy_lstbackupsuite_daily
 * Deploy:          customdeploy_lstbackupsuite_weekly
 * Deploy:          customdeploy_lstbackupsuite_monthly
 * Deploy:          customdeploy_lstbackupsuite_yearly
 *
 *********************************************************************************************/
/**
 * @NApiVersion 2.1
 * @NScriptType MapReduceScript
 */
define(['N/email', 'N/search', 'N/record', 'N/log', 'N/file', 'N/runtime', 'N/task', 'N/format', './lstbackup_suite_constants', './lstbackup_suite_functions_mr'],
    function (email, search, record, log, file, runtime, task, format, constants, functions) {
        function getInputData() 
        {
            let strDebugTitle = `${constants.STR_DEBUG_TITLE_MAP} (getInputData)`;
            let customRecordNameCache = {};
            let savedParentId;
            let configId;
            let filter;
            try 
            {
                const script = runtime.getCurrentScript();
                savedParentId = script.getParameter({ name: constants.SCRIPT_PARAM_RECORD_ID });
                log.debug({ title: strDebugTitle, details: 'Retrieved savedParentId from parameter: ' + savedParentId });
                //  filter = savedParentId ? [["internalid", "anyof", savedParentId]] : [[["custrecord_lstbackupsuite_daily", "is", "T"], "OR", ["custrecord_lstbackupsuite_weekly", "is", "T"], "OR", ["custrecord_lstbackupsuite_monthly", "is", "T"], "OR", ["custrecord_lstbackupsuite_yearly", "is", "T"]]];
                 filter = savedParentId ? [["internalid", "anyof", savedParentId]] : [[[constants.DAILY_SCHEDULE_FIELD, "is", "T"], "OR", [constants.WEEKLY_SCHEDULE_FIELD, "is", "T"], "OR", [ constants.MONTHLY_SCHEDULE_FIELD, "is", "T"], "OR", [constants.YEARLY_SCHEDULE_FIELD, "is", "T"]]]
            } 
            catch (error)
            {
                log.error({ title: strDebugTitle, details: 'recordId not found' });
                return [];
            }

            try {
                const configSearch = search.create({
                    type: constants.CONFIG_RECORD_TYPE,
                    filters: filter,
                    columns: 
                    [
                        search.createColumn({ name: "lastmodified", sort: search.Sort.DESC }),
                        search.createColumn({ name: "internalid" }),
                        search.createColumn({ name: constants.CABINET_FOLDER_FIELD }),
                        search.createColumn({ name: constants.EMAIL_NOTIF_FIELD }),
                        search.createColumn({ name: constants.SCHEDULE_STATUS_FIELD }),
                        search.createColumn({name: constants.EMAIL_AUTHOR_FIELD}),
                        search.createColumn({ name: constants.DAILY_SCHEDULE_FIELD}),
                        search.createColumn({ name: constants.WEEKLY_SCHEDULE_FIELD}),
                        search.createColumn({ name: constants.MONTHLY_SCHEDULE_FIELD}),
                        search.createColumn({ name: constants.YEARLY_SCHEDULE_FIELD}),
                        // search.createColumn({name: "custrecord_lstbackupsuite_daily", label: "Daily ( occurs every day at 12:00 AM )"}),
                        // search.createColumn({name: "custrecord_lstbackupsuite_weekly", label: "Weekly ( occurs every Monday at 12:00 AM )"}),
                        // search.createColumn({name: "custrecord_lstbackupsuite_monthly", label: "Monthly ( occurs on 1st day of every month at 12:00 AM )"}),
                        // search.createColumn({name: "custrecord_lstbackupsuite_yearly", label: "Yearly  ( occurs on 1st day of every Year at 12:00 AM )"}),
                    ]
                });
               
                const results = configSearch.run().getRange({ start: 0, end: 1 });
                log.audit({ title: strDebugTitle, details: 'save searches : ' + JSON.stringify(results) });
                if (!results || results.length === 0) 
                {
                    log.debug({ title: strDebugTitle, details: 'No custom record found' });
                    return [];
                }

                const result = results[0];
                 configId = result.getValue({ name: "internalid" });
                log.debug({ title: strDebugTitle, details: 'Retrieved configId: ' + configId + ', type: ' + typeof configId });

                if (!isNaN(parseInt(configId))) 
                {
                    try 
                    {
                        const configRec = record.load({ type: constants.CONFIG_RECORD_TYPE, id: parseInt(configId) });
                        configRec.setValue({ fieldId: constants.SCHEDULE_STATUS_FIELD, value: constants.STATUS_IN_PROGRESS });
                        configRec.save();
                        log.debug({ title: strDebugTitle, details: 'Set schedule status to In Progress (3) for config ID: ' + configId });
                    } 
                    catch (e) 
                    {
                        log.error({ title: strDebugTitle + ' error', details: 'Failed to set schedule status for config ID ' + configId + ': ' + e.toString() });
                    }
                } 
                else 
                {
                    log.error({ title: strDebugTitle + ' error', details: 'Invalid configId: ' + configId });
                    return [];
                }

                const folderId = result.getValue({ name: constants.CABINET_FOLDER_FIELD });
                const email = result.getValue({ name: constants.EMAIL_NOTIF_FIELD });

                const sublistSearch = search.create({
                    type: constants.RECORD_TYPE_SUBRECORD,
                    filters: [["custrecord_lstbackupsuite_parent", "anyof", configId]],
                    columns: 
                    [
                        search.createColumn({ name: constants.SUBLIST_NAME_FIELD }),
                        search.createColumn({ name: constants.SAVE_SEARCH_FIELD }),
                        search.createColumn({ name: constants.COMPLETE_STATUS_FIELD }),
                        search.createColumn({ name: "internalid" })
                    ]
                });

                const allRecords = [];
                const sublistResults = functions.getSearchResults(sublistSearch);
                log.debug({ title: strDebugTitle, details: 'Found ' + sublistResults.length + ' sublist records for config ID: ' + configId });

                sublistResults.forEach(function (sublistResult) 
                {
                    const sublistName = sublistResult.getText({ name: constants.SUBLIST_NAME_FIELD });
                    const savedSearchId = sublistResult.getValue({ name: constants.SAVE_SEARCH_FIELD });
                    const sublistId = sublistResult.getValue({ name: "internalid" });
                    log.debug({ title: strDebugTitle, details: 'Retrieved sublistId: ' + sublistId + ', type: ' + typeof sublistId + ', sublistName: ' + sublistName + ', savedSearchId=' + savedSearchId });

                    if (isNaN(parseInt(sublistId))) 
                    {
                        log.error({ title: strDebugTitle + ' error', details: 'Invalid sublistId: ' + sublistId });
                        return;
                    }

                    if (sublistName && savedSearchId) 
                    {
                        try 
                        {
                            const recSearch = search.load({ id: savedSearchId });
                            const titles = search.lookupFields({ type: search.Type.SAVED_SEARCH, id: savedSearchId, columns: ["title"] }).title;
                            const searchRecType = recSearch.searchType || sublistName;
                            let recTitle;
                            const searchTitle = titles;
                            log.debug({ title: strDebugTitle, details: 'Loaded saved search ID: ' + savedSearchId + ', title: ' + searchTitle });

                            if (searchTitle && !searchTitle.match(/^\d+$/) && !searchTitle.startsWith('customrecord')) 
                            {
                                recTitle = searchTitle;
                                log.debug({ title: strDebugTitle, details: 'Using saved search title for recTitle: ' + recTitle });
                            } 
                            else if (searchRecType.startsWith('customrecord')) 
                            {
                                if (customRecordNameCache[searchRecType]) 
                                {
                                    recTitle = customRecordNameCache[searchRecType];
                                } 
                                else 
                                {
                                    const customRecordSearch = search.create({
                                        type: 'customrecordtype',
                                        filters: [['scriptid', 'is', searchRecType]],
                                        columns: ['name']
                                    });
                                    const customRecordResults = customRecordSearch.run().getRange({ start: 0, end: 1 });
                                    recTitle = customRecordResults.length > 0 ? customRecordResults[0].getValue('name') || 'CustomRecord_' + sublistId : 'CustomRecord_' + sublistId;
                                    customRecordNameCache[searchRecType] = recTitle;
                                    log.debug({ title: strDebugTitle, details: 'Custom record type ' + searchRecType + ' resolved to name: ' + recTitle });
                                }
                            } 
                            else 
                            {
                                recTitle = functions.formatRecordType(searchRecType);
                                log.debug({ title: strDebugTitle, details: 'Standard record type ' + searchRecType + ' formatted to: ' + recTitle });
                            }

                            log.debug({ title: strDebugTitle, details: 'Saved search ' + savedSearchId + ': title=' + searchTitle + ', searchType=' + searchRecType + ', sublistName=' + sublistName + ', using recTitle=' + recTitle });

                            allRecords.push({
                                configId: configId,
                                folderId: folderId,
                                email: email,
                                recordType: searchRecType,
                                recordTitle: recTitle,
                                savedSearchId: savedSearchId,
                                sublistId: sublistId,
                                searchTitle: searchTitle
                            });

                            if (sublistId && !isNaN(parseInt(sublistId))) 
                            {
                                try 
                                {
                                    const sublistRec = record.load({ type: constants.RECORD_TYPE_SUBRECORD, id: parseInt(sublistId) });
                                    sublistRec.setValue({ fieldId: constants.COMPLETE_STATUS_FIELD, value: constants.STATUS_NO_DATA });
                                    sublistRec.save();
                                    log.debug({ title: strDebugTitle, details: 'Updated sublist status to No Data (2) for ID: ' + sublistId });
                                } 
                                catch (e) 
                                {
                                    log.error({ title: strDebugTitle + ' error', details: 'Failed to update sublist status for ID ' + sublistId + ': ' + e.toString() });
                                }
                            }
                        } 
                        catch (e) 
                        {
                            log.error({ title: strDebugTitle + ' error', details: 'Error processing saved search ' + savedSearchId + ': ' + e.toString() });
                        }
                    } 
                    else 
                    {
                        log.debug({ title: strDebugTitle, details: 'Skipping sublist record ' + sublistId + ': Missing sublistName or savedSearchId' });
                    }
                });

                log.debug({ title: strDebugTitle, details: 'Total saved searches found: ' + allRecords.length });
                return allRecords;
            } 
            catch (e) 
            {
                // if (configId && !isNaN(parseInt(configId))) {
                    try 
                    {
                        const configRec = record.load({ type: constants.CONFIG_RECORD_TYPE, id: parseInt(configId) });
                        configRec.setValue({ fieldId: constants.SCHEDULE_STATUS_FIELD, value: constants.STATUS_FAILED });
                        configRec.save();
                        log.debug({ title: strDebugTitle, details: 'Updated schedule status for config ID: ' + configId });
                    } 
                    catch (err) 
                    {
                        log.error({ title: strDebugTitle + ' error', details: 'Failed to update schedule status for config ID ' + configId + ': ' + err.toString() });
                    }
                // }
                log.error({ title: strDebugTitle + ' error', details: e.toString() });
                return [];
            }
        }

        function map(context) 
        {
            let strDebugTitle = `${constants.STR_DEBUG_TITLE_MAP} (map)`;
            if (!context.value) 
            {
                log.error({ title: strDebugTitle + ' error', details: 'No data found from GetInputData' });
                return;
            }

            try 
            {
                const data = JSON.parse(context.value);
                const safeRecType = data.recordType.replace(/_/g, '-');
                const mapKey = safeRecType + '_' + data.configId + '_' + data.sublistId;
                context.write({
                    key: mapKey,
                    value: JSON.stringify(data)
                });
            } 
            catch (e) 
            {
                const data = JSON.parse(context.value);
                if (data.configId && !isNaN(parseInt(data.configId))) 
                {
                    try 
                    {
                        const configRec = record.load({ type: constants.CONFIG_RECORD_TYPE, id: parseInt(data.configId) });
                        configRec.setValue({ fieldId: constants.SCHEDULE_STATUS_FIELD, value: constants.STATUS_FAILED });
                        configRec.save();
                        log.debug({ title: strDebugTitle, details: 'Updated schedule status for config ID: ' + data.configId });
                    } 
                    catch (err) 
                    {
                        log.error({ title: strDebugTitle + ' error', details: 'Failed to update schedule status for config ID ' + data.configId + ': ' + err.toString() });
                    }
                }
                log.error({ title: strDebugTitle + ' error', details: e.toString() });
            }
        }

        function reduce(context) 
        {
            let strDebugTitle = `${constants.STR_DEBUG_TITLE_MAP} (reduce)`;
            if (!context.key && !context.values)
            {
                log.error({ title: strDebugTitle + ' error', details: 'No data found from Map' });
                return;
            }

            try 
            {
                const keyParts = context.key.split('_');
                if (keyParts.length !== 3) 
                {
                    log.error({ title: strDebugTitle + ' error', details: 'Invalid context.key format: ' + context.key });
                    return;
                }
                const recType = keyParts[0].replace(/-/g, '_');
                const configId = keyParts[1];
                const sublistId = keyParts[2];
                log.debug({ title: strDebugTitle, details: 'Reduce key parsed: recType=' + recType + ', configId=' + configId + ', sublistId=' + sublistId });

                const data = JSON.parse(context.values[0]);
                const folderId = data.folderId;
                const email = data.email;
                const recTitle = data.recordTitle;
                const searchTitle = data.searchTitle;
                const savedSearchId = data.savedSearchId;

                const recSearch = search.load({ id: savedSearchId });
                const results = functions.getSearchResults(recSearch);
                const recordCount = results.length;
                log.audit({ title: strDebugTitle, details: 'Results Count in save search of: ' + searchTitle + ' is ' + recordCount });

                if (recordCount === 0) 
                {
                    log.audit({ title: strDebugTitle, details: 'No data found for saved search ' + savedSearchId + ' (' + searchTitle + ')' });
                    try 
                    {
                        const logRecord = record.create({ type: constants.EXECUTION_LOG_RECORD_TYPE, isDynamic: true });
                        logRecord.setValue({ fieldId: constants.BACKUP_DATE_FIELD, value: new Date() });
                        logRecord.setValue({ fieldId: constants.RECORD_TYPE_FIELDS, value: recType });
                        logRecord.setValue({ fieldId: constants.BACKUP_STATUS_FIELD, value: constants.STATUS_NO_DATA_TEXT });
                        logRecord.setValue({ fieldId: constants.NO_OF_RECORDS_FIELD, value: 0 });
                        const logId = logRecord.save();
                        log.debug({ title: strDebugTitle, details: 'Backup Log Saved for empty search, Log ID: ' + logId + ' for record type: ' + recType });
                    } 
                    catch (e) 
                    {
                        log.error({ title: strDebugTitle + ' Error Saving Backup Execution Log for empty search ' + recType, details: e.toString() });
                    }

                    if (sublistId && !isNaN(parseInt(sublistId))) 
                    {
                        try 
                        {
                            const sublistRec = record.load({ type: constants.RECORD_TYPE_SUBRECORD, id: parseInt(sublistId) });
                            sublistRec.setValue({ fieldId: constants.COMPLETE_STATUS_FIELD, value: constants.STATUS_NO_DATA });
                            sublistRec.save();
                            log.debug({ title: strDebugTitle, details: 'Updated sublist status to No Data (2) for ID: ' + sublistId });
                        } 
                        catch (e) 
                        {
                            log.error({ title: strDebugTitle + ' error', details: 'Failed to update sublist status for ID ' + sublistId + ': ' + e.toString() });
                        }
                    }
                    return;
                }

                //here...
                // var succ_save = record.submitFields({
                //     type: constants.CONFIG_RECORD_TYPE,
                //     id: parseInt(configId),
                //     values: {
                //         // 'custrecord_rating': '2'
                //         'custrecord_lstbackupsuite_schedulestatus': constants.STATUS_SUCCESS
                //     }
                // });

                // log.audit({ title: "aaaa1111"+strDebugTitle, details: 'Updated status to success for : ' + succ_save });

                const dateFolderId = functions.getOrCreateDateFolder(recType, folderId);
                if (!dateFolderId) 
                {
                    log.error({ title: strDebugTitle + ' Error', details: 'Failed to get or create date folder for ' + recType });
                    return;
                }

                const categoryFolderId = functions.getOrCreateCategoryFolder(dateFolderId, recType);
                if (!categoryFolderId)
                {
                    log.error({ title: strDebugTitle + ' Error', details: 'Failed to get or create category folder for ' + recType });
                    return;
                }

                const fileName = (searchTitle && searchTitle.startsWith('LSTBackup Suite') ? 
                    searchTitle.replace(/[\s\-]+/g, '_').replace(/[^a-zA-Z0-9_]/g, '') : 
                    'LSTBackup_Suite_' + recTitle.replace(/[\s\-]+/g, '_').replace(/[^a-zA-Z0-9_]/g, ''));

                const placeholderFile = file.create({
                    name: fileName,
                    fileType: file.Type.CSV,
                    contents: 'Placeholder',
                    folder: categoryFolderId
                });
                const fileId = placeholderFile.save();
                log.debug({ title: strDebugTitle, details: 'Created placeholder CSV file: ' + fileName + ', ID: ' + fileId });

                const searchTask = task.create({ taskType: task.TaskType.SEARCH });
                searchTask.savedSearchId = savedSearchId;
                searchTask.fileId = fileId;
                const searchTaskId = searchTask.submit();
                log.debug({ title: strDebugTitle, details: 'Submitted search task for saved search ' + savedSearchId + ', task ID: ' + searchTaskId });

                try 
                {
                    const fileUrl = file.load({ id: fileId }).url;
                    const logRecord = record.create({ type: constants.EXECUTION_LOG_RECORD_TYPE, isDynamic: true });
                    logRecord.setValue({ fieldId: constants.BACKUP_DATE_FIELD, value: new Date() });
                    logRecord.setValue({ fieldId: constants.RECORD_TYPE_FIELDS, value: recType });
                    logRecord.setValue({ fieldId: constants.BACKUP_STATUS_FIELD, value:  'Success' });
                    logRecord.setValue({ fieldId: constants.NO_OF_RECORDS_FIELD, value: recordCount });
                    logRecord.setValue({ fieldId: constants.FILE_URL_FIELD, value: fileUrl });
                    const logId = logRecord.save();
                    log.debug({ title: strDebugTitle, details: 'Backup Log Saved, Log ID: ' + logId + ' for record type: ' + recType });
                } 
                catch (e) 
                {
                    log.error({ title: strDebugTitle + ' Error Saving Backup Execution Log for ' + recType, details: e.toString() });
                }

                if (sublistId && !isNaN(parseInt(sublistId))) 
                {
                    try
                    {
                        const sublistRec = record.load({ type: constants.RECORD_TYPE_SUBRECORD, id: parseInt(sublistId) });
                        sublistRec.setValue({ fieldId: constants.COMPLETE_STATUS_FIELD, value: constants.STATUS_SUCCESS });
                        sublistRec.save();
                        log.debug({ title: strDebugTitle, details: 'Updated sublist status for ID: ' + sublistId });
                    }
                    catch (e) 
                    {
                        log.error({ title: strDebugTitle + ' error', details: 'Failed to update sublist status for ID ' + sublistId + ': ' + e.toString() });
                    }
                } else 
                {
                    log.error({ title: strDebugTitle + ' error', details: 'Invalid sublistId: ' + sublistId });
                }

                context.write({
                    key: configId,
                    value: JSON.stringify({
                        fileId: [fileId],
                        email: email,
                        recordType: recType,
                        recordTitle: recTitle,
                        rowCount: recordCount,
                        sublistId: sublistId
                    })
                });
            } 
            catch (e) 
            {
                if (configId && !isNaN(parseInt(configId))) 
                {
                    try 
                    {
                        const configRec = record.load({ type: constants.CONFIG_RECORD_TYPE, id: parseInt(configId) });
                        configRec.setValue({ fieldId: constants.SCHEDULE_STATUS_FIELD, value: constants.STATUS_FAILED });
                        configRec.save();
                        log.debug({ title: strDebugTitle, details: 'Updated schedule status for config ID: ' + configId });
                    } 
                    catch (err)
                    {
                        log.error({ title: strDebugTitle + ' error', details: 'Failed to update schedule status for config ID ' + configId + ': ' + err.toString() });
                    }
                }
                log.error({ title: strDebugTitle + ' error in reduce', details: e.toString() });
            }
        }

        function summarize(context)
        {
            let strDebugTitle = `${constants.STR_DEBUG_TITLE_MAP} (summarize)`;
             
            log.debug({ title: "AAAA1111"+strDebugTitle, details: 'Summarize' });
            if (!context.output) 
            {
                log.error({ title: strDebugTitle + ' error', details: 'No output gets from reduce' });
                return;
            }

            try 
            {
                let fileIds = [];
                let emails = '';
                let totalRows = 0;
                let recordTitles = [];
                var configId ;

                context.output.iterator().each(function (key, value)
                {
                    const data = JSON.parse(value);
                    fileIds = fileIds.concat(data.fileId);
                    emails = data.email;
                    totalRows += typeof data.rowCount === 'string' ? 1000 : data.rowCount;
                    configId = key;

                    var succ_save = record.submitFields({
                    type: constants.CONFIG_RECORD_TYPE,
                    id: parseInt(configId),
                    values: {
                        // 'custrecord_rating': '2'
                        'custrecord_lstbackupsuite_schedulestatus': constants.STATUS_SUCCESS
                    }
                });
                log.audit({ title: "aaaa1111"+strDebugTitle, details: 'Updated status to success for : ' + succ_save });
                    if (recordTitles.indexOf(data.recordTitle) === -1) 
                    {
                        recordTitles.push(data.recordTitle);
                    }
                    return true;
                });

                // if (configId && !isNaN(parseInt(configId))) 
                if (configId) 
                {
                    try
                    {
                        const executionLogSearch = search.create({
                            type: constants.EXECUTION_LOG_RECORD_TYPE,
                            filters:
                            [
                                ['created', 'onorafter', 'today']
                            ],
                            columns: 
                            [
                                search.createColumn({ name: constants.BACKUP_DATE_FIELD, sort: search.Sort.DESC }),
                                search.createColumn({ name: constants.BACKUP_STATUS_FIELD })
                            ]
                        });

                        const logResults = executionLogSearch.run().getRange({ start: 0, end: 1 });
                        if (logResults.length > 0) 
                        {
                            const latestLog = logResults[0];
                            const backupDate = latestLog.getValue({ name: constants.BACKUP_DATE_FIELD });
                            const parsedDate = format.parse({ value: backupDate, type: format.Type.DATETIME });
                            const status = latestLog.getValue({ name: constants.BACKUP_STATUS_FIELD });
                            log.audit({ title: strDebugTitle, details: 'backupdate: ' + backupDate });
                            log.audit({ title: strDebugTitle, details: 'parsedDate: ' + parsedDate });
                            log.audit({ title: strDebugTitle, details: 'status: ' + status });

                            try 
                            {
                                const configRec = record.load({ type: constants.CONFIG_RECORD_TYPE, id: parseInt(configId) });
                                configRec.setValue({ fieldId: constants.SCHEDULE_STATUS_FIELD, value: constants.STATUS_SUCCESS });
                                configRec.setValue({ fieldId: constants.LAST_RUN_DATE_FIELD, value: parsedDate });
                                configRec.setValue({ fieldId: constants.STATUS_FIELD, value: status });
                                configRec.save();
                                log.audit({ title: strDebugTitle, details: 'Updated config ID: ' + configId + ' with schedule status: 1, last run date: ' + backupDate + ', status: ' + status });
                            } 
                            catch (e)
                            {
                                log.error({ title: strDebugTitle + ' error', details: 'Failed to update config record for ID ' + configId + ': ' + e.toString() });
                            }
                        } 
                        else 
                        {
                            log.debug({ title: strDebugTitle, details: 'No execution log found for config ID: ' + configId });
                            try 
                            {
                                const configRec = record.load({ type: constants.CONFIG_RECORD_TYPE, id: parseInt(configId) });
                                configRec.setValue({ fieldId: constants.SCHEDULE_STATUS_FIELD, value: constants.STATUS_SUCCESS });
                                configRec.save();
                                log.debug({ title: strDebugTitle, details: 'Updated schedule status for config ID: ' + configId });
                            } 
                            catch (e) 
                            {
                                log.error({ title: strDebugTitle + ' error', details: 'Failed to update schedule status for config ID ' + configId + ': ' + e.toString() });
                            }
                        }
                    } 
                    catch (e) 
                    {
                        log.error({ title: strDebugTitle + ' error', details: 'Failed to search execution log for config ID ' + configId + ': ' + e.toString() });
                    }
                } else 
                {
                    log.error({ title: strDebugTitle + ' error', details: 'Invalid configId: ' + configId });
                    var customrecord_lstbackupsuiteconfigurationSearchObj = search.create({
                        type: "customrecord_lstbackupsuiteconfiguration",
                        filters:
                        [
                        ],
                        columns:
                        [
                            search.createColumn({name: "internalid", label: "Internal ID"}),
                            search.createColumn({name: "lastmodified", label: "Last Modified", sort: search.Sort.DESC})
                        ]
                        }).run().getRange({ start: 0, end: 1 }); 
                        log.debug({ title: strDebugTitle, details: 'customrecord_lstbackupsuiteconfigurationSearchObj result count: ' + customrecord_lstbackupsuiteconfigurationSearchObj });
                        if (customrecord_lstbackupsuiteconfigurationSearchObj.length > 0)
                        {
                            var configId = customrecord_lstbackupsuiteconfigurationSearchObj[0].getValue({ name: "internalid" });
                            var configRec = record.load({ type: constants.CONFIG_RECORD_TYPE, id: parseInt(configId) });
                            configRec.setValue({ fieldId: constants.SCHEDULE_STATUS_FIELD, value: constants.STATUS_SUCCESS });
                            configRec.save();
                            log.debug({ title: strDebugTitle, details: 'Updated schedule status for config ID In summarize else block: ' + configId });
                        }
                }

                let emailAuthorId = null;
                const configSearch = search.create({
                    type: constants.CONFIG_RECORD_TYPE,
                    filters: [],
                    columns: 
                    [
                        search.createColumn({ name: "internalid", sort: search.Sort.DESC }),
                        search.createColumn({ name: constants.EMAIL_AUTHOR_FIELD, label: "Email Author" })
                    ]
                });

                const results = configSearch.run().getRange({ start: 0, end: 1 });
                const firstResult = results[0];
                if (firstResult) 
                {
                    emailAuthorId = firstResult.getValue({ name: constants.EMAIL_AUTHOR_FIELD }) || null;
                }
                log.debug({ title: strDebugTitle, details: 'emailAuthorId: ' + emailAuthorId });

                if (emails && fileIds.length > 0) 
                {
                    const currentDate = new Date();
                    const istOffset = 5.5 * 60 * 60 * 1000;
                    const istDate = new Date(currentDate.getTime() + istOffset);
                    const formattedDate = istDate.getUTCFullYear() + '-' +
                        ('0' + (istDate.getUTCMonth() + 1)).slice(-2) + '-' +
                        ('0' + istDate.getUTCDate()).slice(-2);

                    try 
                    {
                        email.send({
                            author: emailAuthorId,
                            recipients: emails,
                            subject: 'Backup CSV Files for ' + formattedDate,
                            body: 'Dear Recipient,\n\n' +
                                'Backup process completed on ' + formattedDate + '.\n' +
                                'Record types processed: ' + recordTitles.join(', ') + '\n' +
                                'Total records: ' + totalRows + '\n\n' +
                                'CSV files have been saved to the file cabinet.',
                            attachments: fileIds.map(function (fileId) { return file.load({ id: fileId }); })
                        });
                        log.debug({ title: strDebugTitle, details: 'Email sent to ' + emails + ' with ' + fileIds.length + ' attachments' });
                    } catch (e) 
                    {
                        log.error({ title: strDebugTitle + ' error', details: 'Failed to send email: ' + e.toString() });
                    }
                } 
                else 
                {
                    log.debug({ title: strDebugTitle + ' error', details: 'No email or file IDs found for notification' });
                }

                context.mapSummary.errors.iterator().each(function (key, error) 
                {
                    log.error({ title: strDebugTitle + ' MAP Error', details: error });
                    return true;
                });

                context.reduceSummary.errors.iterator().each(function (key, error) 
                {
                    log.error({ title: strDebugTitle + ' Reduce Error', details: error });
                    return true;
                });
            } 
            catch (e) 
            {
                if (configId && !isNaN(parseInt(configId))) 
                {
                    try
                    {
                        const configRec = record.load({ type: constants.CONFIG_RECORD_TYPE, id: parseInt(configId) });
                        configRec.setValue({ fieldId: constants.SCHEDULE_STATUS_FIELD, value: constants.STATUS_FAILED });
                        configRec.save();
                        log.debug({ title: strDebugTitle, details: 'Updated schedule status for config ID: ' + configId });
                    } 
                    catch (err) 
                    {
                        log.error({ title: strDebugTitle + ' error', details: 'Failed to update schedule status for config ID ' + configId + ': ' + err.toString() });
                    }
                }
                log.error({ title: strDebugTitle + ' error in summarize', details: e.toString() });
            }
        }

        return {
            getInputData,
            map,
            reduce,
            summarize
        };
    });