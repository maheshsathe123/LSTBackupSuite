/*********************************************************************************************
* Copyright © 2025, Oracle and/or its LST Counsaltacy Pvt. Ltd., All rights reserved.
*
* Name:           LSTBackup_suite_child_cs   ( lstbackup_suite_child_cs.js )
*
* Version:         2.1.0   -   25-Jul-2025  -   MS.     -   Initial development.
*
* Author:          LiveStrong Technologies
*
* Purpose:         To set the value to Record Type field based on the selected option from the custom select field.
*
* Script:          customscript_lstbackupsuite_child_cs
* Deploy:          customdeploy_lstbackupsuite_child_cs
*
* Notes:
*
*********************************************************************************************/
/**
 * @NApiVersion 2.x
 * @NScriptType ClientScript
 */
define([], function() { function fieldChanged(scriptContext) 
    {
        var currentRecord = scriptContext.currentRecord;
        var fieldName = scriptContext.fieldId;
        if (fieldName === 'custpage_field_option') 
        {
            var selectedValue = currentRecord.getValue({ fieldId: 'custpage_field_option' });
            currentRecord.setValue({ fieldId: 'custrecord_lstbackupsuite_name', value: selectedValue });
        }
        return true;
    }

    return {
        fieldChanged: fieldChanged
    };
});