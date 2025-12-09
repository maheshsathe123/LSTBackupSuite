/*********************************************************************************************
 * Copyright © 2025, Oracle and/or its LST Consultancy Pvt. Ltd., All rights reserved.
 *
 * Name:           lstbackup_suite_functions_su    (lstbackup_suite_functions_su.js)
 *
 * Version:         2.1.0   -   29-Jul-2025  -   MS.     -   Initial development.
 *
 * Author:          LiveStrong Technologies
 *
 * Purpose:         Helper functions for Suitelet Script.
 *
 *********************************************************************************************/
/**
 * @NApiVersion 2.1
 */
define(['N/task', 'N/log', 'N/record', './lstbackup_suite_constants'], function(task, log, record, constants) {
    function triggerMapReduceTask(recordId, context) 
    {
        // Create a Map/Reduce task
        var mrTask = task.create({
            taskType: task.TaskType.MAP_REDUCE,
            scriptId: constants.MAP_REDUCE_SCRIPT_ID,
            deploymentId: constants.MAP_REDUCE_DEPLOYMENT_ID,
            params: 
            {
                [constants.RECORD_ID_PARAM]: recordId
            }
        });

        log.debug({ title: constants.DEBUG_TITLE, details: 'Map/Reduce Task Params: ' + JSON.stringify(mrTask.params) });
        // Submit the Map/Reduce task
        var taskId = mrTask.submit();
        log.debug({ title: constants.DEBUG_TITLE, details: 'Map/Reduce Task Submitted, Task ID: ' + taskId });
        record.submitFields({
            type: constants.CUSTOM_RECORD_TYPE,
            id: recordId,
            values: 
            {
                [constants.TASK_ID_FIELD]: taskId,
                [constants.SCHEDULE_STATUS_FIELD]: constants.SCHEDULE_STATUS_PROCESSING,
                [constants.PERCENT_COMPLETE_FIELD]: '0%'
            },
            options: { ignoreMandatoryFields: true }
        });
        // Send a response to the client
        context.response.write('Map/Reduce task submitted successfully.');
    }

    function checkTaskStatus(recordId, context)
    {
        // Retrieve the task ID from the record
        var configRecord = record.load({ type: constants.CUSTOM_RECORD_TYPE, id: recordId });
        var taskId = configRecord.getValue({ fieldId: constants.TASK_ID_FIELD });

        if (!taskId) 
        {
            log.error({ title: constants.DEBUG_TITLE + ' error ', details: 'Task ID not found on record ID: ' + recordId });
            context.response.write('Error: Task ID not found.');
            return;
        }

        // Check the task status
        var taskStatus = task.checkStatus({ taskId: taskId });
        log.debug({ title: constants.DEBUG_TITLE, details: { taskId: taskId, status: taskStatus.status, stage: taskStatus.stage, percentageCompleted: taskStatus.getPercentageCompleted()} });
        var percentComplete = taskStatus.getPercentageCompleted();
        var percentCompleted = percentComplete + '%';
        log.debug({ title: constants.DEBUG_TITLE, details: `Percent Complete log: ${percentComplete}` });

        // Update the percent complete field on the record
        record.submitFields({
            type: constants.CUSTOM_RECORD_TYPE,
            id: recordId,
            values: { [constants.PERCENT_COMPLETE_FIELD]: percentCompleted },
            options: { ignoreMandatoryFields: true }
        });
        log.debug({ title: constants.DEBUG_TITLE, details: `Updated percent complete to ${percentCompleted} for record ID: ${recordId}` });

        // Send a response to the client
        context.response.write('Task status checked successfully.');
    }

    return {
        triggerMapReduceTask: triggerMapReduceTask,
        checkTaskStatus: checkTaskStatus
    };
});