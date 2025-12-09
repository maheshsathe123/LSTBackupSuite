/*********************************************************************************************
* Copyright © 2025, Oracle and/or its LST Counsaltacy Pvt. Ltd., All rights reserved.
*
* Name:           LSTBackup Suite_Suitelet   (lstbackup_suite_suitelet.js )
*
* Version:         2.1.0   -   12-Jul-2025  -   MS.     -   Initial development.
*
* Author:          LiveStrong Technologies
*
* Purpose:         To trigger the map/reduce deployment or check task status when called from client script
*
* Script:          customscript_lstbackupsuite_suitelet
* Deploy:          customdeploy_lstbackupsuite_suitelet
*
* Notes:
*
*********************************************************************************************/
/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define(['N/log', './lstbackup_suite_functions_su', './lstbackup_suite_constants'], function(log, functions, commons) {
    function onRequest(context) 
    {
        let strDebugTitle = ` lstbackup_suite_suitelet (onRequest)`;
        try 
        {
            // Get the record ID and action from the request parameters
            var recordId = context.request.parameters.recordId;
            log.debug({ title: commons.DEBUG_TITLE_SUITELET, details: 'Record ID: ' + recordId });
            var action = context.request.parameters.action;

            if (!recordId)
            {
                log.error({ title: commons.DEBUG_TITLE_SUITELET + ' error ', details: 'Record ID is missing.' });
                context.response.write('Error: Record ID is missing.');
                return;
            }

            if (action === commons.ACTION_TRIGGER) 
            {
                functions.triggerMapReduceTask(recordId, context);
            } 
            else if (action === commons.ACTION_CHECK_STATUS) 
            {
                functions.checkTaskStatus(recordId, context);
            } 
            else 
            {
                log.error({ title: commons.DEBUG_TITLE_SUITELET + ' error ', details: 'Invalid action parameter: ' + action });
                context.response.write('Error: Invalid action parameter.');
            }
        } 
        catch (e) 
        {
            log.error({ title: commons.DEBUG_TITLE_SUITELET + ' error ', details: 'Error in Suitelet: ' + e.message });
            context.response.write('Error: ' + e.message);
        }
    }

    return {
        onRequest: onRequest
    };
});