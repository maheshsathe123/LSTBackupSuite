/*********************************************************************************************
* Copyright © 2025, Oracle and/or its LST Counsaltacy Pvt. Ltd., All rights reserved.
*
* Name:           LSTBackup_suite_ue_child (lstbackup_suite_ue_child.js )
*
* Version:         2.1.0   -   25-Jul-2025  -   MS.     -   Initial development.
*
* Author:          LiveStrong Technologies
*
* Purpose:         To Create a custom field of record type with value excluding specific options.
*
* Script:          customscript_lstbackupsuite_child_ue
* Deploy:          customdeploy_lstbackupsuite_child_ue
*
* Notes:
*
*********************************************************************************************/
/**
 * @NApiVersion 2.1
 * @NScriptType UserEventScript
 */
define(['N/record', 'N/log', 'N/ui/serverWidget', 'N/query', 'N/search'], function (record, log, serverWidget, query, search) {
    function beforeLoad(context) {
        try {
            // Get the form or record context
            var form = context.form;
            var currentRecord = context.newRecord;
            var recordType = '	customrecord_lstbackupsuite_record_type'; // Custom record internal ID
            var fieldId = 'custrecord_lstbackupsuite_name'; // Custom select field ID
           
            var excludedOptions =
            [
                    'Allocation Schedule Destination Line',
                    'Allocation Schedule Source Line',
                    'App Definition',
                    'App Package',
                    'Bill of Materials',
                    'Bill of Materials Revision',
                    'Bill of Materials Revision Component',
                    'Billing Account',
                    'Case Profile',
                    'Certificate',
                    'Charge Billing Mode',
                    'Consolidated Exchange Rate',
                    'Create Revenue Plans On',
                    'Cross Charge Request',
                    'Custom GL Lines Configuration',
                    'Driver\'s License',
                    'Employee Status Category',
                    'Government-Issued ID Type',
                    'Integration',
                    'Inventory Number',
                    'Inventory Status',
                    'Item Process Family',
                    'Item Process Group',
                    'Item Source',
                    'Item Vendor Price',
                    'Job',
                    'Job Requisition',
                    'Job Requisition Posting Type',
                    'Job Requisition Status',
                    'Kudos',
                    'News Item',
                    'Order Type',
                    'Organization Value',
                    'Other Government-Issued ID',
                    'Passport',
                    'Pick Task',
                    'Position',
                    'Price Book',
                    'Price Plan',
                    'Supply Chain Snapshot Simulation',
                    'Time off Aproval status',
                    'Time-Off Change',
                    'Time-off Change Time Unit',
                    'Time-off Change Type',
                    'Time-Off Plan',
                    'Time-Off Request',
                    'Time-Off Rule',
                    'Time-Off Type'
            ];
            // Get the field definition
            var field = form.getField({id: fieldId });

            if (field && field.type === 'select') 
            {
                // Retrieve select options
                var selectOptions = field.getSelectOptions();

                var filteredOptions = selectOptions.filter(function (option) 
                {
                    return !excludedOptions.includes(option.text);
                });
                // Create a new select field to display the options
                var newSelectField = form.addField({ id: 'custpage_field_option', type: 'select', label: 'Record Type' });
                form.insertField({ field: newSelectField, isBefore: true, nextfield: 'custrecord_lstbackupsuites_subbrecordtyp' });
                // Add a blank option to allow for no selection
                newSelectField.addSelectOption({ value: '', text: '' });

                // Add options to the new select field
                filteredOptions.forEach(function (option) 
                {
                    newSelectField.addSelectOption({ value: option.value, text: option.text });
                });

                var currentValue = currentRecord.getValue({ fieldId: fieldId });
                if (currentValue) {
                    // Verify the current value is in the filtered options
                    var isValidOption = filteredOptions.some(function (option) {
                        return option.value == currentValue;
                    });
                    if (isValidOption) {
                        newSelectField.defaultValue = currentValue;
                    } else {
                        log.debug({
                            title: 'Invalid Option',
                            details: 'The value ' + currentValue + ' is not in the filtered options for custpage_field_option.'
                        });
                    }
                }

                form.clientScriptModulePath = './lstbackup_suite_child_cs.js';
            } 
            else 
            {
                log.error({ title: 'Error', details: 'Field ' + fieldId + ' is not a select field or does not exist.'});
            }

             // Hide the original select field
            var originalField = form.getField({ id: fieldId });
            if (originalField) {
                originalField.updateDisplayType({ displayType: serverWidget.FieldDisplayType.HIDDEN });
            }
            log.debug({ title: 'Before Load', details: 'Form loaded successfully with custom select field.' });
        } 
        catch (e) 
        {
            log.error({  title: 'Error in beforeLoad',  details: e.toString() });
        }
    }
     

    return {
        beforeLoad: beforeLoad
    };
});