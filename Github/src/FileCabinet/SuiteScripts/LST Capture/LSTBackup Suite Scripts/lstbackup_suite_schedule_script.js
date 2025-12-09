/**
 * @NApiVersion 2.x
 * @NScriptType ScheduledScript
 * @NModuleScope SameAccount
 */
define(['N/search', 'N/record', 'N/file', 'N/log'], function (search, record, file, log) {

    function createFileCabinetFolder(folderName) {
        var folderExists = false;
        var parentFolderId = null;

        // Check if folder already exists
        var folderSearch = search.create({
            type: search.Type.FOLDER,
            filters: [['name', 'is', folderName]],
            columns: ['internalid']
        });

        var results = folderSearch.run().getRange({ start: 0, end: 1 });
        if (results.length > 0) {
            folderExists = true;
            parentFolderId = results[0].getValue('internalid');
            log.debug('Folder exists with ', 'Folder ID: ' + parentFolderId);
        }

        if (!folderExists) {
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

    // function createSearchForCustomRecords() {
    //     // Fetch all custom records in the account
    //     var allCustomRecords = search.create({
    //         type: 'customrecordtype',
    //         columns: ['scriptid', 'name']
    //     });

    //     allCustomRecords.run().each(function (result) {
    //         var scriptId = result.getValue('scriptid'); // e.g., "customrecord_myrecord"
    //         var recordName = result.getValue('name');   // User-friendly record name

    //         var searchTitle = 'test987 - ' + recordName;
    //         var searchScriptId = '_testsu_' + scriptId.replace('customrecord_', '').toLowerCase();

    //         // Check if saved search already exists
    //         var searchExists = false;
    //         var existingSearch = search.create({
    //             type: 'savedsearch',
    //             filters: [['titletext', 'is', searchTitle]], // Check by title since script ID is harder to control
    //             columns: ['internalid']
    //         });
    //         var searchResults = existingSearch.run().getRange({ start: 0, end: 1 });
    //         if (searchResults.length > 0) {
    //             searchExists = true;
    //             log.debug('Search Exists', 'Saved search already exists for ' + searchTitle);
    //         }

    //         if (!searchExists) {
    //             try {
    //                 var savedSearch = search.create({
    //                     type: scriptId,
    //                     title: searchTitle,
    //                     // id: searchScriptId, // Optional: Set custom script ID for the search
    //                     ispublic: true,    // Set the search to public
    //                     columns: [{ name: 'internalid' }]
    //                 });

    //                 var searchId = savedSearch.save();
    //                 var searchRecord = search.load({
    //                     id: searchId,
    //                 });
    //                  searchRecord.isPublic = true;
    //                 searchRecord.save();
    //                 log.debug('Saved Search Updated', 'Set as public for ' + searchTitle);
    //                 log.debug('Saved Search Created', searchTitle + ' (ID: ' + searchId + ')');

    //             } catch (e) {
    //                 log.error('Error Creating Search for ' + scriptId, e.message);
    //             }
    //         }

    //         return true;
    //     });
    // }

    // function createSearchForCustomRecords() {
    //     // Fetch all custom records in the account
    //     var allCustomRecords = search.create({
    //         type: 'customrecordtype',
    //         columns: ['scriptid', 'name']
    //     });

    //     allCustomRecords.run().each(function (result) {
    //         var scriptId = result.getValue('scriptid'); // e.g., "customrecord_myrecord"
    //         var recordName = result.getValue('name');   // User-friendly record name

    //         var searchTitle = 'test987 - ' + recordName;
    //         var searchScriptId = '_testsu_' + scriptId.replace('customrecord_', '').toLowerCase();

    //         // Check if saved search already exists
    //         var searchExists = false;
    //         var existingSearch = search.create({
    //             type: 'savedsearch',
    //             filters: [['titletext', 'is', searchTitle]],
    //             columns: ['internalid']
    //         });
    //         var searchResults = existingSearch.run().getRange({ start: 0, end: 1 });
    //         if (searchResults.length > 0) {
    //             searchExists = true;
    //             log.debug('Search Exists', 'Saved search already exists for ' + searchTitle);
    //         }

    //         if (!searchExists) {
    //             try {
    //                 // Get all body fields for the custom record type
    //                 var columns = [];
    //                 var fieldLookup = search.create({
    //                     type: 'customrecordtype',
    //                     filters: [['scriptid', 'is', scriptId]],
    //                     columns: [{
    //                         name: 'customrecordcustomfields',
    //                         join: null
    //                     }]
    //                 });

    //                 var fieldResults = fieldLookup.run().getRange({ start: 0, end: 1000 });
    //                 if (fieldResults.length > 0) {
    //                     var customFields = fieldResults[0].getValue({ name: 'customrecordcustomfields' });

    //                     // Add internalid as the first column
    //                     columns.push({ name: 'internalid' });

    //                     // Parse custom fields and add body fields to columns
    //                     if (customFields) {
    //                         var fieldList = customFields.split(',');
    //                         fieldList.forEach(function (fieldId) {
    //                             // Only include body fields (not sublist fields)
    //                             if (fieldId && fieldId.startsWith('custrecord')) {
    //                                 columns.push({ name: fieldId });
    //                             }
    //                         });
    //                     }
    //                 }

    //                 // If no custom fields found, still include internalid
    //                 if (columns.length === 0) {
    //                     columns.push({ name: 'internalid' });
    //                 }

    //                 // Create the saved search with all body fields
    //                 var savedSearch = search.create({
    //                     type: scriptId,
    //                     title: searchTitle,
    //                     id: searchScriptId,
    //                     ispublic: true,
    //                     columns: columns
    //                 });

    //                 var searchId = savedSearch.save();
    //                 var searchRecord = search.load({
    //                     id: searchId
    //                 });
    //                 searchRecord.isPublic = true;
    //                 searchRecord.save();

    //                 log.debug('Saved Search Updated', 'Set as public for ' + searchTitle);
    //                 log.debug('Saved Search Created', searchTitle + ' (ID: ' + searchId + ') with ' + columns.length + ' columns');

    //             } catch (e) {
    //                 log.error('Error Creating Search for ' + scriptId, e.message);
    //             }
    //         }

    //         return true;
    //     });
    // }




    function createSearchForCustomRecords() {
        // Fetch all custom record types
        var customRecordSearch = search.create({
            type: 'customrecordtype',
            columns: ['scriptid', 'name']
        });

        customRecordSearch.run().each(function(result) {
            var scriptId = result.getValue('scriptid'); // e.g., "customrecord_myrecord"
            var recordName = result.getValue('name');   // User-friendly record name

            var searchTitle = 'testsds987 - ' + recordName;
            var searchScriptId = '_testsu_' + scriptId.replace('customrecord_', '').toLowerCase();

            // Check if saved search already exists
            var searchExists = false;
            var existingSearch = search.create({
                type: 'savedsearch',
                filters: [['titletext', 'is', searchTitle]],
                columns: ['internalid']
            });
            var searchResults = existingSearch.run().getRange({ start: 0, end: 1 });
            if (searchResults.length > 0) {
                searchExists = true;
                log.debug('Search Exists', 'Saved search already exists for ' + searchTitle);
            }

            if (!searchExists) {
                try {
                    // Load the custom record type to get its fields
                    var customRecordType = record.load({
                        type: scriptId,
                        isDynamic: false
                    });

                    // Get all fields using getFields()
                    var columns = [{ name: 'internalid' }]; // Always include internalid
                    var fields = customRecordType.getFields();

                    // Filter for body fields (those starting with 'custrecord')
                    fields.forEach(function(fieldId) {
                        if (fieldId.startsWith('custrecord')) {
                            columns.push({ name: fieldId });
                        }
                    });

                    // Create the saved search with all body fields
                    var savedSearch = search.create({
                        type: scriptId,
                        title: searchTitle,
                        id: searchScriptId,
                        isPublic: true,
                        columns: columns
                    });

                    // var searchId = savedSearch.save();
                    log.debug('Saved Search Created', searchTitle + ' (ID: ' +  + ') with ' + columns.length + ' columns');

                } catch (e) {
                    log.error('Error Creating Search for ' + scriptId, e.message);
                }
            }

            return true; // Continue processing next custom record
        });
    }

    function execute(context) {
        var folderName = 'LSTBackup Suite';
        createFileCabinetFolder(folderName);
        createSearchForCustomRecords();
    }

    return {
        execute: execute
    };
});