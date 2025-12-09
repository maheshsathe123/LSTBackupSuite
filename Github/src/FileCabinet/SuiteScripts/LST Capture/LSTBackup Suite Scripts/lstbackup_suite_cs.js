/*********************************************************************************************
* Copyright © 2025, Oracle and/or its LST Counsaltacy Pvt. Ltd., All rights reserved.
*
* Name:            LSTBackup Suite - Client Script     (lstbackup_suite_cs.js)
*
* Version:         2.1.0   -   12-Jul-2025  -   MS.     -   Initial development.
*
* Author:          LiveStrong Technologies
*
* Purpose:         To update the fields on LSTBackup Suite - Configuration record
*
* Script:          customscript_lstbackupsuite_client
* Deploy:          customdeploy_lstbackupsuite_client
*
* Notes:
*
*********************************************************************************************/
/**
 * @NApiVersion 2.1
 * @NScriptType ClientScript
 * @NModuleScope SameAccount
 */
//'./LST_backupsuite_configuration_constancts',           constants,
define(['N/currentRecord', 'N/record', 'N/ui/dialog', 'N/url', 'N/https', 'N/search', './lstbackup_suite_functions_cs'], 
function (currentRecord, record, dialog, url, https, search,  functions) {

    function fieldChanged(scriptContext) 
    {
        functions.fieldChanged(scriptContext);
    }

    function lineInit(scriptContext) 
    {
        functions.lineInit(scriptContext);
    }

    function triggerMapReduce() 
    {
        functions.triggerMapReduce();
    }

    function pagerefresh()
    {
        functions.pagerefresh();
    }

    return {
        fieldChanged: fieldChanged,
        lineInit: lineInit,
        triggerMapReduce: triggerMapReduce,
        pagerefresh: pagerefresh
    };
});