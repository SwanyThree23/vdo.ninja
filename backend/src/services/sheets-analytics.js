import { google } from 'googleapis';
import { mcpManager } from '../mcp/integrations.js';

export class SheetsAnalytics {
  constructor() {
    this.auth = null;
    this.sheets = null;
  }

  async initialize() {
    // Initialize Google Sheets API with service account
    if (process.env.GOOGLE_SHEETS_CREDS) {
      const credentials = JSON.parse(process.env.GOOGLE_SHEETS_CREDS);
      this.auth = new google.auth.GoogleAuth({
        credentials,
        scopes: ['https://www.googleapis.com/auth/spreadsheets']
      });
      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
    }
  }

  async logStreamMetrics(streamId, metrics) {
    const sheets = mcpManager.getClient('googleSheets');

    await sheets.callTool('write_range', {
      spreadsheetId: process.env.METRICS_SHEET_ID,
      range: 'StreamMetrics!A:Z',
      values: [[
        new Date().toISOString(),
        streamId,
        metrics.viewers,
        metrics.revenue,
        metrics.chatMessages,
        metrics.highlights,
        metrics.peakViewers || 0,
        metrics.avgWatchTime || 0,
        metrics.newFollowers || 0,
        metrics.subscriptions || 0
      ]]
    });
  }

  async generateDashboard(dateRange) {
    const sheets = mcpManager.getClient('googleSheets');

    // Get data
    const data = await sheets.callTool('read_range', {
      spreadsheetId: process.env.METRICS_SHEET_ID,
      range: 'StreamMetrics!A:Z'
    });

    // Create pivot and charts via Sheets API
    await sheets.callTool('batch_update', {
      spreadsheetId: process.env.METRICS_SHEET_ID,
      requests: [{
        addChart: {
          chart: {
            spec: {
              title: 'Viewer Trends',
              basicChart: {
                chartType: 'LINE',
                domains: [{ domain: { sourceRange: { sources: [{ sheetId: 0, startRowIndex: 0 }] } } }],
                series: [{ series: { sourceRange: { sources: [{ sheetId: 0, startColumnIndex: 2 }] } } }]
              }
            }
          }
        }
      }]
    });

    return data;
  }

  async getWeeklySummary() {
    const sheets = mcpManager.getClient('googleSheets');

    const data = await sheets.callTool('read_range', {
      spreadsheetId: process.env.METRICS_SHEET_ID,
      range: 'StreamMetrics!A:Z'
    });

    // Calculate weekly aggregates
    const now = new Date();
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const weeklyData = data.values.filter(row => {
      const date = new Date(row[0]);
      return date >= weekAgo && date <= now;
    });

    return {
      totalStreams: weeklyData.length,
      totalViewers: weeklyData.reduce((sum, row) => sum + (parseInt(row[2]) || 0), 0),
      totalRevenue: weeklyData.reduce((sum, row) => sum + (parseFloat(row[3]) || 0), 0),
      avgViewers: weeklyData.length > 0
        ? weeklyData.reduce((sum, row) => sum + (parseInt(row[2]) || 0), 0) / weeklyData.length
        : 0,
      topStream: weeklyData.reduce((top, row) =>
        (parseInt(row[6]) || 0) > (parseInt(top[6]) || 0) ? row : top,
        weeklyData[0] || []
      )
    };
  }

  async logRevenueEvent(streamId, event) {
    const sheets = mcpManager.getClient('googleSheets');

    await sheets.callTool('write_range', {
      spreadsheetId: process.env.METRICS_SHEET_ID,
      range: 'Revenue!A:F',
      values: [[
        new Date().toISOString(),
        streamId,
        event.type, // donation, subscription, bits, etc.
        event.amount,
        event.currency,
        event.username
      ]]
    });
  }

  async logSponsorMention(streamId, mention) {
    const sheets = mcpManager.getClient('googleSheets');

    await sheets.callTool('write_range', {
      spreadsheetId: process.env.METRICS_SHEET_ID,
      range: 'Sponsors!A:G',
      values: [[
        new Date().toISOString(),
        streamId,
        mention.sponsorName,
        mention.duration,
        mention.context,
        mention.sentiment,
        mention.verified ? 'Yes' : 'No'
      ]]
    });
  }

  async exportToCSV(sheetName) {
    const sheets = mcpManager.getClient('googleSheets');

    const data = await sheets.callTool('read_range', {
      spreadsheetId: process.env.METRICS_SHEET_ID,
      range: `${sheetName}!A:Z`
    });

    // Convert to CSV format
    return data.values.map(row => row.join(',')).join('\n');
  }
}

export default SheetsAnalytics;
