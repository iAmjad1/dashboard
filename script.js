// Configuration
const CONFIG = {
  EXCLUDED_SHEETS: ["Scan", "SheetMapping", "Config", "ScanCache", "SearchLog", "Suspended", "Abandoned", "debug", "DashboardData"],
  SCAN_SPREADSHEET_ID: "1dKN45qjr8fm7XqEW8YT6e5wSRpdp53C2EeqTLSZnP2I",
  SCAN_SHEETS: ["Sheet1", "Sheet2", "Sheet3", "Sheet4"],
  START_ROW: 5,
  BARCODE_COLUMN: 7, // Column G
  NAME_COLUMN: 15 // Column O
};

// Persistent storage for sheet mapping and last processed rows
const SCRIPT_PROPS = PropertiesService.getScriptProperties();

// Debug logging function
function logDebug(message) {
  const debugSheet = getOrCreateSheet("Debug");
  const timestamp = new Date();
  debugSheet.appendRow([timestamp, message]);
}

// Initialize and cache sheet mapping
function getSheetMapping() {
  const cachedMapping = SCRIPT_PROPS.getProperty("sheetMapping");
  if (cachedMapping) return JSON.parse(cachedMapping);
  
  logDebug("Generating new sheet mapping");
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = ss.getSheets();
  const mapping = {};
  let prefix = 1;
  
  sheets.forEach(sheet => {
    const sheetName = sheet.getName();
    if (CONFIG.EXCLUDED_SHEETS.includes(sheetName)) return;
    
    mapping[prefix] = sheetName;
    prefix++;
  });
  
  SCRIPT_PROPS.setProperty("sheetMapping", JSON.stringify(mapping));
  return mapping;
}

// Get last processed row for a scan sheet
function getLastProcessedRow(sheetName) {
  const key = `lastRow_${sheetName}`;
  const value = SCRIPT_PROPS.getProperty(key) || "0";
  return parseInt(value);
}

// Set last processed row for a scan sheet
function setLastProcessedRow(sheetName, row) {
  const key = `lastRow_${sheetName}`;
  SCRIPT_PROPS.setProperty(key, row.toString());
}

// Process barcode scans incrementally
function processScans() {
  try {
    logDebug("===== STARTING SCAN PROCESSING =====");
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheetMapping = getSheetMapping();
    logDebug(`Using sheet mapping: ${JSON.stringify(sheetMapping)}`);
    
    const scanSS = SpreadsheetApp.openById(CONFIG.SCAN_SPREADSHEET_ID);
    logDebug(`Accessed Scans spreadsheet: ${CONFIG.SCAN_SPREADSHEET_ID}`);
    
    // Process each scan sheet incrementally
    CONFIG.SCAN_SHEETS.forEach(sheetName => {
      try {
        logDebug(`Processing scan sheet: ${sheetName}`);
        const scanSheet = scanSS.getSheetByName(sheetName);
        if (!scanSheet) {
          logDebug(`Scan sheet not found: ${sheetName}`);
          return;
        }
        
        const lastRow = scanSheet.getLastRow();
        if (lastRow < 1) {
          logDebug(`No data in ${sheetName}`);
          return;
        }
        
        // Get last processed row
        const lastProcessedRow = getLastProcessedRow(sheetName);
        const startRow = lastProcessedRow + 1;
        
        if (startRow > lastRow) {
          logDebug(`No new scans in ${sheetName}`);
          return;
        }
        
        // Process only new rows
        const scans = scanSheet.getRange(startRow, 1, lastRow - lastProcessedRow, 1).getValues().flat();
        logDebug(`Found ${scans.length} new scans in ${sheetName}`);
        
        scans.forEach((barcode, index) => {
          try {
            if (!barcode) return;
            
            // Extract prefix from barcode
            const prefixMatch = barcode.toString().match(/^(\d+)-/);
            if (!prefixMatch) {
              logDebug(`Invalid barcode format: ${barcode} in ${sheetName}`);
              return;
            }
            
            const prefix = prefixMatch[1];
            const targetSheetName = sheetMapping[prefix];
            if (!targetSheetName) {
              logDebug(`No sheet mapping for prefix ${prefix} (barcode: ${barcode})`);
              return;
            }
            
            logDebug(`Barcode ${barcode} mapped to ${targetSheetName}`);
            const targetSheet = ss.getSheetByName(targetSheetName);
            if (!targetSheet) {
              logDebug(`Target sheet not found: ${targetSheetName}`);
              return;
            }
            
            // Search for barcode in column G
            const barcodeData = targetSheet.getRange(
              CONFIG.START_ROW, 
              CONFIG.BARCODE_COLUMN, 
              targetSheet.getLastRow() - CONFIG.START_ROW + 1, 
              1
            ).getValues().flat();
            
            const matchIndex = barcodeData.findIndex(val => val.toString().trim() === barcode.toString().trim());
            
            if (matchIndex !== -1) {
              // Found a match
              const matchedRow = matchIndex + CONFIG.START_ROW;
              logDebug(`Match found for ${barcode} in ${targetSheetName} at row ${matchedRow}`);
              
              // Highlight the match
              targetSheet.getRange(`A${matchedRow}`).setBackground('#00FF00');
              
              // Record the match
              recordMatch(targetSheetName, barcode);
            } else {
              logDebug(`No match found for ${barcode} in ${targetSheetName}`);
            }
          } catch (e) {
            logDebug(`Error processing barcode ${barcode}: ${e}`);
          }
        });
        
        // Update last processed row
        setLastProcessedRow(sheetName, lastRow);
        logDebug(`Updated last processed row for ${sheetName} to ${lastRow}`);
      } catch (e) {
        logDebug(`Error processing scan sheet ${sheetName}: ${e}`);
      }
    });
    logDebug("===== SCAN PROCESSING COMPLETED =====");
  } catch (e) {
    logDebug(`CRITICAL ERROR in processScans: ${e}`);
  }
}

// Record a match
function recordMatch(sheetName, barcode) {
  try {
    const cacheSheet = getOrCreateSheet("ScanCache");
    const timestamp = new Date();
    
    // Check for duplicates
    const existingData = cacheSheet.getDataRange().getValues();
    const isDuplicate = existingData.some(row => 
      row[1] === sheetName && row[2].toString().trim() === barcode.toString().trim()
    );
    
    if (!isDuplicate) {
      cacheSheet.appendRow([timestamp, sheetName, barcode]);
      logDebug(`Recorded new match: ${sheetName} - ${barcode}`);
    } else {
      logDebug(`Duplicate match skipped: ${sheetName} - ${barcode}`);
    }
  } catch (e) {
    logDebug(`Error recording match: ${e}`);
  }
}

// Get dashboard statistics
function getDashboardStats() {
  try {
    logDebug("Getting dashboard stats");
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // 1. Count of non-excluded sheets
    const allSheets = ss.getSheets();
    const sheetCount = allSheets.filter(sheet => 
      !CONFIG.EXCLUDED_SHEETS.includes(sheet.getName())
    ).length;
    
    // 2. Count of records in all sheets
    let recordCount = 0;
    allSheets.forEach(sheet => {
      if (!CONFIG.EXCLUDED_SHEETS.includes(sheet.getName())) {
        const lastRow = sheet.getLastRow();
        if (lastRow >= CONFIG.START_ROW) {
          recordCount += (lastRow - CONFIG.START_ROW + 1);
        }
      }
    });
    
    // 3. Count unique values in Column O
    let uniqueNames = new Set();
    allSheets.forEach(sheet => {
      if (!CONFIG.EXCLUDED_SHEETS.includes(sheet.getName())) {
        const lastRow = sheet.getLastRow();
        if (lastRow >= CONFIG.START_ROW) {
          const names = sheet.getRange(CONFIG.START_ROW, CONFIG.NAME_COLUMN, lastRow - CONFIG.START_ROW + 1, 1)
            .getValues()
            .flat()
            .filter(name => name !== "");
          
          names.forEach(name => uniqueNames.add(name));
        }
      }
    });
    
    // 4. Get matched records (from cache)
    const cacheSheet = getOrCreateSheet("ScanCache");
    const matchedRecords = cacheSheet.getLastRow() > 1 ? (cacheSheet.getLastRow() - 1) * 3 : 0;
    
    return {
      sheetCount: sheetCount,
      recordCount: recordCount,
      uniqueNames: uniqueNames.size,
      matchedRecords: matchedRecords
    };
  } catch (e) {
    logDebug(`getDashboardStats error: ${e}`);
    return {
      sheetCount: 0,
      recordCount: 0,
      uniqueNames: 0,
      matchedRecords: 0
    };
  }
}

// Get real chart data from matches
function getChartData() {
  try {
    logDebug("Getting chart data");
    const cacheSheet = getOrCreateSheet("ScanCache");
    const sheetMapping = getSheetMapping();
    
    // Get matched counts per sheet
    const matchedCounts = {};
    Object.values(sheetMapping).forEach(sheetName => {
      matchedCounts[sheetName] = 0;
    });
    
    if (cacheSheet.getLastRow() > 1) {
      const matchData = cacheSheet.getRange(2, 2, cacheSheet.getLastRow() - 1, 1).getValues().flat();
      
      matchData.forEach(sheetName => {
        if (matchedCounts[sheetName] !== undefined) {
          matchedCounts[sheetName]++;
        }
      });
    }
    
    logDebug(`Matched counts: ${JSON.stringify(matchedCounts)}`);
    
    // Prepare sunburst data
    const sunburstData = Object.entries(sheetMapping).map(([prefix, sheetName]) => {
      const region = getRegionName(prefix);
      return {
        name: region,
        value: matchedCounts[sheetName] || 0,
        itemStyle: { color: getRegionColor(prefix) },
        children: [
          { name: sheetName, value: matchedCounts[sheetName] || 0 }
        ]
      };
    });
    
    // Prepare performance analysis data
    const performanceData = {
      labels: Object.keys(matchedCounts),
      data: Object.values(matchedCounts)
    };
    
    return {
      sunburstData: sunburstData,
      performanceData: performanceData
    };
  } catch (e) {
    logDebug(`getChartData error: ${e}`);
    return {
      sunburstData: [],
      performanceData: { labels: [], data: [] }
    };
  }
}

// Helper functions for chart data
function getRegionName(prefix) {
  const regions = {
    1: "الشمال",
    2: "الجنوب",
    3: "الوسط",
    4: "المنطقة الرابعة"
  };
  return regions[prefix] || `Sheet ${prefix}`;
}

function getRegionColor(prefix) {
  const colors = {
    1: '#FF9F66',
    2: '#66D9D9',
    3: '#FFD966',
    4: '#9A66D9'
  };
  return colors[prefix] || '#CCCCCC';
}

// Helper function to get or create sheet
function getOrCreateSheet(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    logDebug(`Created new sheet: ${sheetName}`);
    
    // Set headers for cache sheet
    if (sheetName === "ScanCache") {
      sheet.appendRow(["Timestamp", "Sheet", "Barcode"]);
    }
    if (sheetName === "Debug") {
      sheet.appendRow(["Timestamp", "Message"]);
    }
  }
  
  return sheet;
}

// Create time trigger
function createTimeTrigger() {
  // Delete existing triggers
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => ScriptApp.deleteTrigger(trigger));
  
  // Create new trigger (runs every 1 minute)
  ScriptApp.newTrigger('processScans')
    .timeBased()
    .everyMinutes(1)
    .create();
  
  // Initialize last processed rows
  CONFIG.SCAN_SHEETS.forEach(sheetName => {
    setLastProcessedRow(sheetName, 0);
  });
  
  logDebug("Trigger created successfully");
  return "Trigger created! Scans will be processed every minute.";
}

// Reset all data
function resetSystem() {
  // Clear properties
  SCRIPT_PROPS.deleteAllProperties();
  
  // Clear cache sheet
  const cacheSheet = getOrCreateSheet("ScanCache");
  cacheSheet.clearContents();
  cacheSheet.appendRow(["Timestamp", "Sheet", "Barcode"]);
  
  // Clear debug sheet
  const debugSheet = getOrCreateSheet("Debug");
  debugSheet.clearContents();
  debugSheet.appendRow(["Timestamp", "Message"]);
  
  // Initialize last processed rows
  CONFIG.SCAN_SHEETS.forEach(sheetName => {
    setLastProcessedRow(sheetName, 0);
  });
  
  logDebug("System reset complete");
  return "System has been reset to initial state.";
}

// Get all data for dashboard
function getDashboardData() {
  return {
    stats: getDashboardStats(),
    chartData: getChartData()
  };
}

// Entry point for web app
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
      .setTitle('لوحة تحكم الباركود')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Initialize debugging
function initializeDebugging() {
  const debugSheet = getOrCreateSheet("Debug");
  debugSheet.appendRow([new Date(), "Debugging initialized"]);
  return "Debugging initialized.";
}
function fullSetup() {
  // Create required sheets
  const requiredSheets = ["ScanCache", "Debug"];
  requiredSheets.forEach(sheetName => {
    getOrCreateSheet(sheetName);
  });
  
  // Initialize debugging
  initializeDebugging();
  
  // Create time trigger
  createTimeTrigger();
  
  // Generate sheet mapping
  getSheetMapping();
  
  return "Setup completed successfully!";
}
function resetSystem() {
  // Clear properties
  PropertiesService.getScriptProperties().deleteAllProperties();
  
  // Clear cache sheet
  const cacheSheet = getOrCreateSheet("ScanCache");
  cacheSheet.clearContents();
  cacheSheet.appendRow(["Timestamp", "Sheet", "Barcode"]);
  
  // Clear debug sheet
  const debugSheet = getOrCreateSheet("Debug");
  debugSheet.clearContents();
  debugSheet.appendRow(["Timestamp", "Message"]);
  
  // Initialize last processed rows
  CONFIG.SCAN_SHEETS.forEach(sheetName => {
    setLastProcessedRow(sheetName, 0);
  });
  
  return "System has been reset to initial state.";
}
