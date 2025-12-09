/*********************************************************************************************
* Copyright © 2025, Oracle and/or its LST Counsaltacy Pvt. Ltd., All rights reserved.
*
* Name:           LSTBackup suite bundle installation Map/Reduce (lstbackup_suite_bundle_installation_mr.js)
*
* Version:         2.1.0   -   09 -Dec-2025  -   MS.     -   Initial development.
*
* Author:          LiveStrong Technologies
*
* Purpose:         to create save searches for all custom records and create folder name as "LSTBackup Suite"(if not present)
*
* Script:          customscript_lstbackupsuite_bundle_mr
* Deploy:          customdeploy_lstbackupsuite_bundle_mr
*
* Notes:           Converted to Map/Reduce to handle governance limits with large number of records.
*
*********************************************************************************************/
/**
 * @NApiVersion 2.1
 * @NScriptType MapReduceScript
 * @NModuleScope SameAccount
 */
define(['N/search', 'N/record', 'N/file', 'N/log', 'N/runtime', 'N/query'], function (search, record, file, log, runtime, query) {
    var strdebugTitle = 'LSTBackup_suite_bundle_installation_mr';
    function getInputData() 
    {
        strdebugTitle = 'LSTBackup_suite_bundle_installation_mr (getInputData)';
        var scriptObj = runtime.getCurrentScript();
        log.debug({ title: strdebugTitle, details: 'Remaining Usage: ' + scriptObj.getRemainingUsage() });

        var input = [];

        // Collect custom records
        var customRecordSearch = search.create({
            type: 'customrecordtype',
            filters: 
            [
                ['isinactive', 'is', 'F']
            ],
            columns: 
            [
                search.createColumn({ name: 'scriptid' }),
                search.createColumn({ name: 'name' }),
                search.createColumn({ name: 'internalid' }),
                search.createColumn({ name: 'includename' })
            ]
        });

        customRecordSearch.run().each(function (result) {
            input.push({
                type: 'customrecord',
                scriptId: result.getValue('scriptid'),
                name: result.getValue('name'),
                internalid: result.getValue('internalid'),
                includename: result.getValue('includename')
            });
            return true;
        });

        // Collect custom transactions
        var transactionSearchObj = search.create({
            type: 'transaction',
            filters: 
            [
                ["recordtype", "startswith", "custom"],
                "AND",
                ["type", "noneof", "Build", "Unbuild", "VendBill", "VendCred", "VendPymt", "BinWksht", "BinTrnfr", "BlankOrd", "CashRfnd", "CashSale", "CardRfnd", "Check", "CardChrg", "CustCred", "FxReval", "CustDep", "CustRfnd", "Deposit", "DepAppl", "Estimate", "ExpRept", "FinChrg", "FftReq", "GLAdj", "InvAdjst", "InvDistr", "InvTrnfr", "InvWksht", "CustInvc", "ItemShip", "ItemRcpt", "Journal", "Opprtnty", "PChkJrnl", "CustPymt", "PurchCon", "PurchOrd", "PurchReq", "Rfq", "RtnAuth", "RevArrng", "SalesOrd", "CustChrg", "SysJrnl", "Transfer", "TrnfrOrd", "VPrep", "VPrepApp", "VendRfq", "VendAuth", "WorkOrd"],
                "AND",
                ["mainline", "is", "T"]
            ],
            columns: 
            [
                search.createColumn({ name: 'type', summary: 'GROUP', label: 'Type' }),
                search.createColumn({ name: 'recordtype', summary: 'GROUP', label: 'recordtype' }),
                search.createColumn({ name: 'formulatext', formula: '{type}', summary: 'GROUP', label: 'Type Name' })
            ]
        });

        transactionSearchObj.run().each(function (result) {
            input.push({
                type: 'customtransaction',
                scriptId: result.getValue({ name: 'type', summary: 'GROUP' }),
                recordtype: result.getValue({ name: 'recordtype', summary: 'GROUP' }),
                name: result.getText({ name: 'type', summary: 'GROUP' })
            });
            return true;
        });

        // Standard records
        var standardRecords = [
            { type: 'contactcategory', name: 'Contact Category' },
            { type: 'contactrole',     name: 'Contact Role' },
            { type: 'customercategory',    name: 'Customer Category' },
            { type: 'customermessage',    name: 'Customer Message' },
            { type: 'customerstatus',    name: 'Entity Status' },
            { type: 'expensecategory',    name: 'Expense Category' },
            { type: 'fixedamountprojectrevenuerule',    name: 'Fixed Amount Project Revenue Rule' },
            { type: 'glnumberingsequence',    name: 'GL Numbering Sequence' },
            { type: 'notetype',    name: 'Note Type' },
            { type: 'othernamecategory',    name: 'Other Name Category' },
            { type: 'partnercategory',    name: 'Partner Category' },
            { type: 'paymentmethod',    name: 'Payment Method' },
            { type: 'pctcompleteprojectrevenuerule',    name: 'Percent Complete Project Revenue Rule' },
            { type: 'pricelevel',    name: 'Price Level' },
            { type: 'pricinggroup',    name: 'Pricing Group' },
            { type: 'jobtype',    name: 'Project Type' },
            { type: 'recsysblocklist',    name: 'Recommendation Blocklist' },
            { type: 'recsysscenario',    name: 'Recommendation Scenario' },
            { type: 'revenueallocationgroup',    name: 'Revenue Allocation Group' },
            { type: 'revenuerecognitionrule',    name: 'Revenue Recognition Rule' },
            { type: 'salesrole',    name: 'Sales Role' },
            { type: 'term',    name: 'Term' },
            { type: 'vendorcategory',    name: 'Vendor Category' },
            { type: 'winlossreason',    name: 'Win/Loss Reason' }
        ];

        standardRecords.forEach(function (rec) {
            input.push({
                type: 'standard',
                recordType: rec.type,
                name: rec.name
            });
        });

        log.debug({ title: strdebugTitle, details: 'Total items to process: ' + input.length });
        return input;
    }

    function map(context) 
    {
        strdebugTitle = 'LSTBackup_suite_bundle_installation_mr (map)';
        var item = JSON.parse(context.value);
        var scriptObj = runtime.getCurrentScript();
        log.debug({ title: strdebugTitle, details: 'Processing item: ' + JSON.stringify(item) });
        log.debug({ title: strdebugTitle, details: 'Remaining Usage: ' + scriptObj.getRemainingUsage() });

        if (item.type === 'customrecord') 
        {
            processCustomRecord(item);
        } 
        else if (item.type === 'customtransaction') 
        {
            processCustomTransaction(item);
        } 
        else if (item.type === 'standard') 
        {
            processStandardRecord(item);
        }

        log.debug({ title: strdebugTitle, details: 'Remaining Usage after processing: ' + scriptObj.getRemainingUsage() });
    }

    function processCustomRecord(item) 
    {
        var scriptId = item.scriptId;
        var isIncludeName = item.includename;
        var recordName = item.name;
        var recordTypeId = item.internalid;
        var searchTitle = 'LSTBackup Suite - ' + recordName;
        var searchScriptId = scriptId.replace('CUSTOMRECORD_', '');
        var lowersearchid = searchScriptId.toLowerCase();
        log.debug({ title: strdebugTitle, details: 'scriptId : ' + scriptId + ', record name : ' + recordName + ', searchScriptId : ' + searchScriptId + ', lowersearchid : ' + lowersearchid });

        var prefix = 'customsearch_lbs_c_';
        var maxIdLength = 40;
        var maxSuffixLength = maxIdLength - prefix.length;
        var truncatedSearchId = lowersearchid.length > maxSuffixLength ? lowersearchid.substring(0, maxSuffixLength) : lowersearchid;
        var finalSearchId = prefix + recordTypeId;
        log.debug({ title: strdebugTitle, details: 'Original ID: customsearch_c_' + recordTypeId + ', Truncated ID: ' + finalSearchId });

        var existingSearch = search.create({
            type: 'savedsearch',
            filters: [
                ['titletext', 'is', searchTitle],
                "AND",
                ["id", "is", finalSearchId]
            ],
            columns: ['internalid']
        });
        var searchResults = existingSearch.run().getRange({ start: 0, end: 1 });

        if (searchResults.length > 0) 
        {
            log.debug({ title: strdebugTitle, details: 'Saved search already exists for ' + searchTitle + ' (Script ID: ' + searchScriptId + ')' });
            return;
        }

        try 
        {
            var columns = [{ name: 'internalid' }];
            var suiteQL = `SELECT * FROM ${scriptId} WHERE ROWNUM = 1`;
            var queryResults = query.runSuiteQL({ query: suiteQL }).asMappedResults();
            log.debug({ title: strdebugTitle, details: 'Running query for recordtype ' + recordTypeId + ' (' + scriptId + '): ' + suiteQL });
            log.debug({ title: strdebugTitle, details: 'Query Results Found ' + queryResults.length + ' fields for ' + scriptId + ': ' + JSON.stringify(queryResults) });

            var nonNullColumns = [];
            if (queryResults.length > 0) 
            {
                var firstRow = queryResults[0];
                var keys = Object.keys(firstRow);
                log.debug({ title: strdebugTitle, details: 'Field Keys for recordtype ' + scriptId + ' Keys: ' + JSON.stringify(keys) });

                keys.forEach(function (key) {
                    if (key === 'internalid' || key === 'owner' || key === 'abbreviation' || key === 'recordid' || key === 'id') return;
                    if (firstRow[key] !== null && firstRow[key] !== undefined) 
                    {
                        if (!isIncludeName) 
                        {
                            log.debug({ title: strdebugTitle, details: 'Skipped Name Field ID: ' + key + ' skipped because name equals id (' + firstRow['name'] + ') for recordtype ' + scriptId });
                            if (key === 'name') return;
                        }
                        // Removed unnecessary try-catch around push
                        nonNullColumns.push({ name: key });
                        log.debug({ title: strdebugTitle, details: 'Added Field ' + key + ' is supported and non-null for saved search of recordtype ' + scriptId });
                    } 
                    else 
                    {
                        log.debug({ title: strdebugTitle, details: 'Skipped Null Field : ' + key + ' is null or undefined for recordtype ' + scriptId });
                    }
                });
            } 
            else 
            {
                log.debug({ title: strdebugTitle, details: 'No records returned for ' + scriptId + '. Using only internalid.' });
            }

            columns = columns.concat(nonNullColumns);

            if (columns.length === 1) 
            {
                log.debug({ title: strdebugTitle, details: 'No non-null custom body fields found for ' + scriptId + ' (recordtype ID: ' + recordTypeId + '). Using internalid and standard fields.' });
            } 
            else 
            {
                log.debug({ title: strdebugTitle, details: 'Fields Found' + (columns.length - 1) + ' non-null body fields for ' + scriptId });
            }

            var savedSearch = search.create({
                type: scriptId,
                title: searchTitle,
                id: finalSearchId,
                isPublic: true,
                columns: columns
            });

            var searchId = savedSearch.save();
            log.debug({ title: strdebugTitle, details: 'Saved Search Created ' + searchTitle + ' (ID: ' + searchId + ', Script ID: ' + searchScriptId + ') with ' + columns.length + ' columns : ' + JSON.stringify(columns) });
        } 
        catch (e) 
        {
            log.error({ title: strdebugTitle + ' error ', details: 'Skipped Search for ' + scriptId + ' ' + e.message });
        }
    }

    function processCustomTransaction(item) 
    {
        var scriptId = item.scriptId;
        var rectypes = item.recordtype;
        var name = item.name;
        var searchTitle = 'LSTBackup Suite - ' + name;
        var names = name.replace(/\s+/g, '_');
        var lowerName = names.toLowerCase();
        var prefix = 'customsearch_lbs_t_';
        var maxIdLength = 40;
        var maxSuffixLength = maxIdLength - prefix.length;
        var truncatedSearchId = lowerName.length > maxSuffixLength ? lowerName.substring(0, maxSuffixLength) : lowerName;
        var finalSearchId = prefix + truncatedSearchId;

        var existingSearch = search.create({
            type: 'savedsearch',
            filters: [
                ['titletext', 'is', searchTitle]
            ],
            columns: ['internalid']
        });
        var searchResults = existingSearch.run().getRange({ start: 0, end: 1 });

        if (searchResults.length > 0) 
        {
            log.debug({ title: strdebugTitle, details: 'Saved search already exists for ' + searchTitle + ' (Script ID: ' + scriptId + ')' });
            return;
        }

        try 
        {
            var savedSearch = search.create({
                type: rectypes,
                title: searchTitle,
                id: finalSearchId,
                isPublic: true,
                columns: 
                [
                    search.createColumn({ name: "internalid", label: "Internal ID" }),
                    search.createColumn({ name: "tranid", label: "Document Number" }),
                    search.createColumn({ name: "trandate", label: "Date" }),
                    search.createColumn({ name: "amount", label: "Amount" }),
                    search.createColumn({ name: "entity", label: "Name" }),
                    search.createColumn({ name: "subsidiary", label: "Subsidiary" }),
                    search.createColumn({ name: "quantity", label: "Quantity" }),
                    search.createColumn({ name: "account", label: "Account" }),
                    search.createColumn({ name: "accounttype", label: "Account Type" }),
                    search.createColumn({ name: "class", label: "Class" }),
                    search.createColumn({ name: "department", label: "Department" }),
                    search.createColumn({ name: "location", label: "Location" })
                ],
                filters: 
                [
                    search.createFilter({ name: 'mainline', operator: search.Operator.IS, values: ['T'] }),
                    search.createFilter({ name: 'posting', operator: search.Operator.IS, values: ['T'] })
                ]
            });

            var searchId = savedSearch.save();
            log.debug({ title: strdebugTitle, details: 'Created saved search for ' + name + ' with ID: ' + searchId });
        } 
        catch (saveError) 
        {
            log.error({ title: strdebugTitle + ' Error Saving Search for ' + name, details: saveError.message });
        }
    }

    function processStandardRecord(item) 
    {
        var DEBUG_TITLE = 'LSTBackup_suite_bundle_installation_mr (processStandardRecord)';
        var recordType = item.recordType;
        var displayName = item.name;
        var searchTitle = 'LSTBackup Suite - ' + displayName;
        var safeName = displayName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
        var prefix = 'customsearch_lbs_s_';
        var finalSearchId = prefix + safeName.substring(0, 40 - prefix.length);

        var existsCheck = search.create({
            type: 'savedsearch',
            filters: 
            [
                ['id', 'is', finalSearchId],
                'OR',
                ['titletext', 'is', searchTitle]
            ],
            columns: ['internalid']
        }).run().getRange({ start: 0, end: 1 });

        if (existsCheck.length > 0) 
        {
            log.debug(DEBUG_TITLE, 'Already exists → Skipping: ' + searchTitle);
            return;
        }

        var validColumns = [  search.createColumn({ name: 'internalid' }) ];

        try 
        {
            var suiteqlQuery = 'SELECT * FROM ' + recordType + ' WHERE ROWNUM <= 1';
            var result = query.runSuiteQL({ query: suiteqlQuery }).asMappedResults();

            if (result.length > 0) 
            {
                var sampleRow = result[0];
                var fieldIds = Object.keys(sampleRow);

                var alwaysSkip = ['internalid', 'id', 'scriptid', 'isinactive', 'datecreated', 'lastmodifieddate', 'createddate', 'defaultrate', 'firstrun',  'issalesrep', 'merchantaccounts', 'parent', 'stage', 'usecase', 'blocklists', 'cardbrands', 'expenseacct', 'lastassigned', 'useincrm', 'methodtype', 'accountingbook'];

                if (recordType === 'glnumberingsequence') 
                {
                    alwaysSkip.push('name'); // GL Numbering Sequences have a name field that is not supported in saved searches
                }
                fieldIds.forEach(function (fieldId) {
                    fieldId = fieldId.trim();
                    if (!fieldId) return;
                    if (alwaysSkip.indexOf(fieldId.toLowerCase()) !== -1) return;
                    if (validColumns.some(function (c) { return c.name === fieldId; })) return;

                    log.debug(DEBUG_TITLE, 'Testing field: ' + fieldId + ' on ' + recordType);

                    if (isFieldSupportedInSavedSearch(recordType, fieldId)) 
                    {
                        validColumns.push(search.createColumn({ name: fieldId }));
                        log.audit(DEBUG_TITLE, 'Added supported field: ' + fieldId + ' → ' + displayName);
                    } 
                    else 
                    {
                        log.debug(DEBUG_TITLE, 'Blocked unsupported field: ' + fieldId + ' on ' + recordType);
                    }
                });
            }

            if (!validColumns.some(function (c) { return c.name === 'name'; })) 
            {
                if (isFieldSupportedInSavedSearch(recordType, 'name')) 
                {
                    validColumns.push(search.createColumn({ name: 'name' }));
                }
            }

            var backupSearch = search.create({
                type: recordType,
                title: searchTitle,
                id: finalSearchId,
                isPublic: true,
                columns: validColumns
            });

            var savedSearchId = backupSearch.save({ enableSourcing: false, ignoreMandatoryFields: true });

            log.audit(DEBUG_TITLE,
                'SUCCESS → Created: "' + searchTitle + '" | ' +
                'Internal ID: ' + savedSearchId + ' | ' +
                'Script ID: ' + finalSearchId + ' | ' +
                'Columns: ' + validColumns.length
            );
        } 
        catch (mainError) 
        {
            log.error(DEBUG_TITLE + ' - Failed for ' + displayName, mainError.message + ' | ' + mainError.stack);
            if(recordType == 'glnumberingsequence')
            {
                var fallbackSearch = search.create({
                    type: recordType,
                    title: searchTitle,
                    id: finalSearchId,
                    isPublic: true,
                    columns: []
                });
                fallbackSearch.save();
                log.audit(DEBUG_TITLE, 'Created minimal fallback search for: ' + displayName);
            }
            else
            {
                try 
                {
                    var fallback = search.create({
                        type: recordType,
                        title: searchTitle,
                        id: finalSearchId,
                        isPublic: true,
                        columns: [search.createColumn({ name: 'internalid' })]
                    });
                    fallback.save();
                    log.audit(DEBUG_TITLE, 'Created minimal fallback search for: ' + displayName);
                } 
                catch (fallbackError) 
                {
                    log.error(DEBUG_TITLE + ' - Total failure for ' + recordType, fallbackError.message);
                }
            }
        }
    }

    function isFieldSupportedInSavedSearch(recordType, fieldId) 
    {
        if (!fieldId || fieldId === '' || fieldId.toLowerCase() === 'internalid' ) 
        {
            return true;
        }
        else if(fieldId.toLowerCase() == 'name' && recordType === 'glnumberingsequence')
        {
            return false;
        }
        else
        {
            var uniqueSuffix = new Date().getTime() + '_' + Math.random().toString(36).substring(2, 7);
            var testSearchId = 'customsearch_lbs_temp_' + uniqueSuffix;
            try 
            {
                var testSearch = search.create({
                    type: recordType,
                    title: 'TEMP FIELD TEST_'+uniqueSuffix,
                    id: testSearchId,
                    columns: 
                    [
                        search.createColumn({ name: 'internalid' }),
                        search.createColumn({ name: fieldId })
                    ]
                });

                var savedId = testSearch.save({ enableSourcing: false, ignoreMandatoryFields: true });

                try 
                {
                    search.delete({ id: savedId });
                } 
                catch (deleteErr) 
                {
                    log.error(strdebugTitle + ' - Error deleting temp search', deleteErr.message);
                }
                return true;
            } 
            catch (e) 
            {
                log.error(strdebugTitle + ' - Error testing field ' + fieldId, e.message +'for '+recordType);
                return false;
            }
        }
    }

    function summarize(summary) 
    {
        strdebugTitle = 'LSTBackup_suite_bundle_installation_mr (summarize)';
        log.audit({ title: strdebugTitle, details: 'Map/Reduce completed. ' });
    }

    return {
        getInputData: getInputData,
        map: map,
        summarize: summarize
    };
});