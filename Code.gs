// ============================================================
//  PNFOTO — Google Apps Script สำหรับรับข้อมูลจาก SnapQueue
//  วางโค้ดนี้ใน Google Apps Script แล้ว Deploy เป็น Web App
//  Execute as: Me | Who has access: Anyone
// ============================================================

const SHEET_NAME = 'คิวงาน';

// Map สถานะ → ภาษาไทย
const STATUS_LABELS = {
  pending_deposit: 'รอมัดจำ',
  confirmed: 'มัดจำแล้ว',
  shot: 'ถ่ายทำแล้ว',
  delivered: 'ส่งงานแล้ว',
  cancelled: 'ยกเลิก'
};

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss   = SpreadsheetApp.getActiveSpreadsheet();
    let sheet  = ss.getSheetByName(SHEET_NAME);

    // สร้าง Sheet และหัวตาราง ถ้ายังไม่มี
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      const headers = [
        'เลขที่ใบจอง', 'สถานะ', 'ชื่อลูกค้า', 'เบอร์โทร', 'Facebook',
        'ประเภทงาน', 'วันที่ถ่ายทำ', 'ช่วงเวลา', 'สถานที่', 'แพ็กเกจ',
        'ค่าบริการ (฿)', 'ค่าเดินทาง (฿)', 'ส่วนลด (฿)',
        'ยอดรวมสุทธิ (฿)', 'ยอดมัดจำ (฿)', 'ยอดคงเหลือ (฿)',
        'รายละเอียดที่ได้รับ', 'หมายเหตุ',
        'วันที่ออกใบจอง', 'บันทึกเข้า Sheet เมื่อ'
      ];
      sheet.appendRow(headers);
      sheet.setFrozenRows(1);

      // จัดสไตล์หัวตาราง
      const headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground('#18181B').setFontColor('#FFFFFF').setFontWeight('bold');
      sheet.setColumnWidths(1, headers.length, 150);
    }

    // คำนวณยอดเงิน
    const base    = Number(data.basePrice    || 0);
    const travel  = Number(data.travelFee    || 0);
    const disc    = Number(data.discount     || 0);
    const deposit = Number(data.depositAmount || 0);
    const total   = Math.max(0, base + travel - disc);
    const balance = Math.max(0, total - deposit);

    // เพิ่มแถวข้อมูล
    sheet.appendRow([
      data.id,
      STATUS_LABELS[data.status] || data.status,
      data.clientName,
      data.clientPhone || '',
      data.clientFacebook || '',
      data.jobType,
      data.shootDate,
      data.timeSlot,
      data.location,
      data.packageName || '',
      base, travel, disc, total, deposit, balance,
      data.deliverables || '',
      data.notes || '',
      data.createdAt,
      new Date().toLocaleString('th-TH', { timeZone: 'Asia/Bangkok' })
    ]);

    // สีแถรตามสถานะ
    const lastRow  = sheet.getLastRow();
    const rowRange = sheet.getRange(lastRow, 1, 1, 20);
    const colors   = {
      pending_deposit: '#FEF3C7',
      confirmed:       '#D1FAE5',
      shot:            '#DBEAFE',
      delivered:       '#EDE9FE',
      cancelled:       '#FEE2E2'
    };
    const bg = colors[data.status] || '#FFFFFF';
    rowRange.setBackground(bg);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok', row: lastRow }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ทดสอบ: รันฟังก์ชันนี้ใน Apps Script Editor เพื่อดูว่า doPost ทำงานได้ถูกต้อง
function testDoPost() {
  const fakeEvent = {
    postData: {
      contents: JSON.stringify({
        id: 'BK-TEST-001',
        status: 'confirmed',
        clientName: 'ทดสอบ ระบบ',
        clientPhone: '099-999-9999',
        clientFacebook: 'facebook.com/test',
        jobType: 'ถ่ายภาพรับปริญญา',
        shootDate: '2026-12-01',
        timeSlot: 'ครึ่งวันเช้า (07:30 - 12:00)',
        location: 'มหาวิทยาลัยทดสอบ',
        packageName: 'แพ็กเกจระบุเอง',
        basePrice: 3500,
        travelFee: 0,
        discount: 0,
        depositAmount: 1000,
        deliverables: 'ทดสอบรายละเอียด',
        notes: 'ทดสอบหมายเหตุ',
        createdAt: '2026-11-30'
      })
    }
  };
  const result = doPost(fakeEvent);
  Logger.log(result.getContent());
}
