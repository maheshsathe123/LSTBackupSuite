/*********************************************************************************************
 * Copyright © 2025, Oracle and/or its LST Consultancy Pvt. Ltd., All rights reserved.
 *
 * Name:          lstbackup_suite_constants.js   (lstbackup_suite_constants.js)
 *
 * Version:         2.1.0   -   29-Jul-2025  -   MS.     -   Initial development.
 *
 * Author:          LiveStrong Technologies
 *
 * Purpose:         Helper functions for All Scripts of LST Backup Suite, in which the constants are used.
 *
 *********************************************************************************************/
/**
 * @NApiVersion 2.1
 * @NModuleScope SameAccount
 */
define([], function () {
    return {
        //client script constants
        DEBUG_TITLE_CLIENT: "LST_backup_configuration_cs",
        SUBLIST_ID: 'recmachcustrecord_lstbackupsuite_parent',
        RECORD_TYPE_FIELD: 'custrecord_lstbackupsuite_name',
        CUSTOM_FIELD_ID: 'custpage_custom_field',
        SUB_RECORD_TYPE_FIELD: 'custrecord_lstbackupsuites_subbrecordtyp',
        SAVE_SEARCH_FIELD: 'custrecord_lstbackupsuite_save_search',
        CHECKBOX_FIELDS: 
        {
            'custrecord_lstbackupsuite_daily': 'Daily',
            'custrecord_lstbackupsuite_weekly': 'Weekly',
            'custrecord_lstbackupsuite_monthly': 'Monthly',
            'custrecord_lstbackupsuite_yearly': 'Yearly'
        },
        SUITELET_SCRIPT_ID: 'customscript_lstbackupsuite_suitelet',
        SUITELET_DEPLOYMENT_ID: 'customdeploy_lstbackupsuite_suitelet',

      // Suitelet script constants
        DEBUG_TITLE: "LSTBackup Suite_Suitelet",
        ACTION_TRIGGER: 'trigger',
        ACTION_CHECK_STATUS: 'checkStatus',
        MAP_REDUCE_SCRIPT_ID: 'customscript_lstbackupsuite_map_reduce',
        MAP_REDUCE_DEPLOYMENT_ID: 'customdeploy_lstbackupsuite_single',
        RECORD_ID_PARAM: 'custscript_record_id',
        CUSTOM_RECORD_TYPE: 'customrecord_lstbackupsuiteconfiguration',
        TASK_ID_FIELD: 'custrecord_lstbackupsuite_task_id',
        SCHEDULE_STATUS_FIELD: 'custrecord_lstbackupsuite_schedulestatus',
        SCHEDULE_STATUS_PROCESSING: 2,
        PERCENT_COMPLETE_FIELD: 'custrecord_lstbackupsuite_percentcomplet',

        //user event script constants
         STR_DEBUG_TITLE: "LStBackup_Suite_Ue",
        FOLDER_SELECT_ID: 'custpage_lst_folder_dropdown',
        TARGET_FIELD_ID: 'custrecord_lstbackupsuite_cabinet_folder',
        TASK_RUNNING_FIELD_ID: 'custrecord_lstbackupsuite_task_running',
        DEFAULT_FOLDER_NAME: 'LSTBackup Suite',
        BACKUP_LOG_RECORD_TYPE: 'customrecord_lstbackupsuite_executionlog',
        BACKUP_DATE_FIELD: 'custrecord_lstbackupsuite_backup_date',
        BACKUP_STATUS_FIELD: 'custrecord_lstbackupsuite_status',
        LAST_RUN_DATE_FIELD: 'custrecord_lstbackupsuite_last_run_date',
        STATUS_FIELD: 'custrecord_lstbackupsuite_statuss',
        SYNC_BUTTON_ID: 'custpage_trigger_mr_button',
        REFRESH_BUTTON_ID: 'custpage_refresh_page',
        MAP_REDUCE_SCRIPT_ID: 'customscript_lstbackupsuite_map_reduce',
        MAP_REDUCE_DEPLOYMENT_ID: 'customdeploy_lstbackupsuite_single',
        // CLIENT_SCRIPT_PATH: 'SuiteScripts/LST Capture/lstbackup_suite_cs.js',
        CLIENT_SCRIPT_PATH: './lstbackup_suite_cs.js',
        DEPLOYMENT_MAP: 
        {
            'custrecord_lstbackupsuite_daily': 'customdeploy_lstbackupsuite_daily',
            'custrecord_lstbackupsuite_weekly': 'customdeploy_lstbackupsuite_weekly',
            'custrecord_lstbackupsuite_monthly': 'customdeploy_lstbackupsuite_monthly',
            'custrecord_lstbackupsuite_yearly': 'customdeploy_lstbackupsuite_yearly'
        },
        EXCLUDED_OPTIONS: 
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
        ],
        SUBLIST_ID: 'recmachcustrecord_lstbackupsuite_parent',
        FIELD_ID: 'custrecord_lstbackupsuite_name',
        FIELD_ID_UNIQUE: 'custpage_custom_field',
        SUBRECORD_TYPE_FIELD: 'custrecord_lstbackupsuites_subbrecordtyp',

        //map/reduce script constants
        STR_DEBUG_TITLE_MAP: " LSTBackup_Suite_map_reduce",
        CONFIG_RECORD_TYPE: "customrecord_lstbackupsuiteconfiguration",
        RECORD_TYPE_SUBRECORD: "customrecord_lstbackupsuite_record_type",
        EXECUTION_LOG_RECORD_TYPE: "customrecord_lstbackupsuite_executionlog",
        SCRIPT_PARAM_RECORD_ID: "custscript_record_id",
        CABINET_FOLDER_FIELD: "custrecord_lstbackupsuite_cabinet_folder",
        EMAIL_NOTIF_FIELD: "custrecord_lstbackupsuite_email_notif",
        SCHEDULE_STATUS_FIELD: "custrecord_lstbackupsuite_schedulestatus",
        SUBLIST_NAME_FIELD: "custrecord_lstbackupsuite_name",
        SAVE_SEARCH_FIELD: "custrecord_lstbackupsuite_save_search",
        COMPLETE_STATUS_FIELD: "custrecord_lstbackupsuite_completestatus",
        BACKUP_DATE_FIELD: "custrecord_lstbackupsuite_backup_date",
        RECORD_TYPE_FIELDS: "custrecord_lstbackupsuite_record_type",
        BACKUP_STATUS_FIELD: "custrecord_lstbackupsuite_status",
        NO_OF_RECORDS_FIELD: "custrecord_lstbackupsuite_no_of_record",
        FILE_URL_FIELD: "custrecord_lstbackupsuite_file_url",
        LAST_RUN_DATE_FIELD: "custrecord_lstbackupsuite_last_run_date",
        STATUS_FIELD: "custrecord_lstbackupsuite_statuss",
        EMAIL_AUTHOR_FIELD: "custrecord_lstbackupsuite_email_author",
        DAILY_SCHEDULE_FIELD: "custrecord_lstbackupsuite_daily",
        WEEKLY_SCHEDULE_FIELD: "custrecord_lstbackupsuite_weekly",
        MONTHLY_SCHEDULE_FIELD: "custrecord_lstbackupsuite_monthly",
        YEARLY_SCHEDULE_FIELD: "custrecord_lstbackupsuite_yearly",
        STATUS_SUCCESS: 1,
        STATUS_NO_DATA: 2,
        STATUS_IN_PROGRESS: 3,
        STATUS_FAILED: 4,
        STATUS_NO_DATA_TEXT: "No Data",
        ENTITY_TYPES:['contact', 'customer', 'employee', 'partner', 'vendor', 'job', 'lead', 'prospect'],
        TRANSACTION_TYPES: ['salesorder', 'invoice', 'cashsale', 'cashrefund', 'creditmemo', 'estimate', 'opportunity', 'purchaseorder', 'vendorbill', 'vendorcredit', 'vendorpayment', 'journalentry', 'deposit', 'transfer', 'transferorder', 'workorder', 'itemfulfillment', 'itemreceipt', 'inventoryadjustment', 'inventorytransfer', 'returnauthorization', 'salesreturn', 'purchaserequisition', 'check', 'billpayment', 'expensereport', 'timebill', 'bintransfer', 'intercompanyjournalentry', 'assemblybuild', 'assemblyunbuild', 'inventorycount', 'payment', 'vendreturn', 'workordercompletion', 'workorderclose', 'binworksheet', 'blanketpurchaseorder', 'creditcardcharge', 'creditcardrefund', 'customerdeposit', 'customerpayment', 'customerpaymentauthorization', 'customerrefund', 'depositapplication', 'inboundshipment', 'inventorycostrevaluation', 'inventorystatuschange', 'orderreservation', 'paycheck', 'paycheckjournal', 'periodendjournal', 'purchasecontract', 'revenuearrangement', 'revenuecommitment', 'revenuecommitmentreversal', 'storepickupfulfillment', 'vendorcredit', 'vendorprepayment', 'vendorprepaymentapplication', 'vendorreturnauthorization', 'wave', 'workorderissue', 'inventoryworksheet'],
        ACTIVITY_TYPES: ['task', 'event', 'phonecall', 'calendarevent', 'projecttask', 'note', 'message'],
        ITEM_TYPES: ['inventoryitem', 'noninventoryitem', 'serviceitem', 'assemblyitem', 'kititem', 'itemgroup', 'descriptionitem', 'discountitem', 'markupitem', 'paymentitem', 'subtotalitem', 'otherchargeitem', 'fulfillmentrequest'],
        EXPENSE_TYPES: ['expensecategory']
    };
    
});
