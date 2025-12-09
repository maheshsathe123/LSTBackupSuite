/*********************************************************************************************
 * Copyright © 2025, Oracle and/or its LST Consultancy Pvt. Ltd., All rights reserved.
 *
 * Name:            lstbackup_suite_functions_mr  (lstbackup_suite_functions_mr.js)
 *
 * Version:         2.1.0   -   30-Jul-2025  -   MS.     -   Initial development.
 *
 * Author:          LiveStrong Technologies
 *
 * Purpose:         Helper functions for  Map/Reduce script, used in the LST Backup Suite.
 *
 *********************************************************************************************/
/**
 * @NApiVersion 2.1
 * @NModuleScope SameAccount
 */
define(['N/search', 'N/record', 'N/file', './lstbackup_suite_constants'],
    function (search, record, file, constants) {
        function getSearchResults(nSearch) 
        {
            let strDebugTitle = `${constants.STR_DEBUG_TITLE_MAP} (getSearchResults)`;
            const resultset = nSearch.run();
            const returnSearchResults = [];
            let resultslice;
            let index = 0;
            do
            {
                 resultslice = resultset.getRange({ start: index, end: index + 1000 });
                for (let rs in resultslice) 
                {
                    returnSearchResults.push(resultslice[rs]);
                    index++;
                }
            } while (resultslice.length >= 1000);
            return returnSearchResults;
        }

        function getOrCreateDateFolder(recType, rootFolderId) 
        {
            let strDebugTitle = `${constants.STR_DEBUG_TITLE_MAP} (getOrCreateDateFolder)`;
            try 
            {
                const currentDate = new Date();
                const istOffset = 5.5 * 60 * 60 * 1000;
                const istDate = new Date(currentDate.getTime() + istOffset);
                const dateFolderName = istDate.getUTCFullYear() + '-' +
                    ('0' + (istDate.getUTCMonth() + 1)).slice(-2) + '-' +
                    ('0' + istDate.getUTCDate()).slice(-2);

                const dateFolderSearch = search.create({
                    type: search.Type.FOLDER,
                    filters: 
                    [
                        ['name', 'is', dateFolderName],
                        'and',
                        ['parent', 'is', rootFolderId]
                    ],
                    columns: ['internalid']
                });

                let dateFolderId = null;
                const dateFolderResults = getSearchResults(dateFolderSearch);
                if (dateFolderResults.length > 0) 
                {
                    dateFolderId = dateFolderResults[0].getValue('internalid');
                    log.debug({ title: strDebugTitle, details: 'Using existing folder ' + dateFolderName + ' with ID: ' + dateFolderId });
                }

                if (!dateFolderId) 
                {
                    const dateFolderRecord = record.create({ type: record.Type.FOLDER });
                    dateFolderRecord.setValue({ fieldId: 'name', value: dateFolderName });
                    dateFolderRecord.setValue({ fieldId: 'parent', value: rootFolderId });
                    dateFolderId = dateFolderRecord.save();
                    log.debug({ title: strDebugTitle, details: 'Created date folder ' + dateFolderName + ' with ID: ' + dateFolderId + ' under root folder ID: ' + rootFolderId });
                }

                return dateFolderId;
            } 
            catch (e) 
            {
                log.error({ title: strDebugTitle, details: 'Error in getOrCreateDateFolder for ' + recType + ': ' + e.toString() });
                return null;
            }
        }

        function getOrCreateCategoryFolder(dateFolderId, recType) 
        {
            let strDebugTitle = `${constants.STR_DEBUG_TITLE_MAP} (getOrCreateCategoryFolder)`;
            try 
            {
                log.debug({ title: strDebugTitle, details: 'Processing category for recType: ' + recType });
                const normalizedRecType = (recType || '').toLowerCase();
                let category;

                if (!normalizedRecType) {
                    category = 'Other Records';
                    log.debug({ title: strDebugTitle, details: 'recType is empty or null, defaulting to Other Records' });
                } 
                else if (constants.ENTITY_TYPES.indexOf(normalizedRecType) !== -1) 
                {
                    category = 'Entity Records';
                } 
                else if (constants.TRANSACTION_TYPES.indexOf(normalizedRecType) !== -1) 
                {
                    category = 'Transaction Records';
                } 
                else if (constants.ACTIVITY_TYPES.indexOf(normalizedRecType) !== -1) 
                {
                    category = 'Activity Records';
                } 
                else if (constants.ITEM_TYPES.indexOf(normalizedRecType) !== -1) 
                {
                    category = 'Item Records';
                } 
                else if (constants.EXPENSE_TYPES.indexOf(normalizedRecType) !== -1) 
                {
                    category = 'Expense Records';
                } 
                else if (normalizedRecType.startsWith('customrecord')) 
                {
                    category = 'Custom Records';
                } 
                else if (normalizedRecType.startsWith('customtransaction') ||  normalizedRecType.startsWith('custompurchase') ||  normalizedRecType.startsWith('customsale')) 
                {
                    category = 'Custom Transaction Record';
                } 
                else 
                {
                    category = 'Other Records';
                }

                log.debug({ title: strDebugTitle, details: 'Determined category for recType=' + recType + ' (normalized: ' + normalizedRecType + '): ' + category });

                const categoryFolderSearch = search.create({
                    type: search.Type.FOLDER,
                    filters: 
                    [
                        ['name', 'is', category],
                        'and',
                        ['parent', 'is', dateFolderId]
                    ],
                    columns: ['internalid']
                });

                let categoryFolderId = null;
                const categoryFolderResults = getSearchResults(categoryFolderSearch);
                if (categoryFolderResults.length > 0) 
                {
                    categoryFolderId = categoryFolderResults[0].getValue('internalid');
                    log.debug({ title: strDebugTitle, details: 'Using existing folder ' + category + ' with ID: ' + categoryFolderId });
                }

                if (!categoryFolderId) 
                {
                    const categoryFolderRecord = record.create({ type: record.Type.FOLDER });
                    categoryFolderRecord.setValue({ fieldId: 'name', value: category });
                    categoryFolderRecord.setValue({ fieldId: 'parent', value: dateFolderId });
                    categoryFolderId = categoryFolderRecord.save();
                    log.debug({ title: strDebugTitle, details: 'Created category folder ' + category + ' with ID: ' + categoryFolderId + ' under date folder ID: ' + dateFolderId });
                }
                return categoryFolderId;
            } 
            catch (e) 
            {
                log.error({ title: strDebugTitle + ' error in getOrCreateCategoryFolder', details: e.toString() });
                return null;
            }
        }

        function formatRecordType(recType) 
        {
            let strDebugTitle = `${constants.STR_DEBUG_TITLE_MAP} (formatRecordType)`;
            if (!recType) return 'Record';
            const words = recType.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').split(' ');
            return words.map(function (word) { return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(); }).join(' ').trim();
        }

        return {
            getSearchResults,
            getOrCreateDateFolder,
            getOrCreateCategoryFolder,
            formatRecordType
        };
    });