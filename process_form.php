<?php
/**
 * ระบบดูแลต้นไม้ส่วนตัว - Plantory (Grow with Love)
 * ไฟล์: process_form.php
 * คำอธิบาย: PHP Form Handler (Vanilla PHP)
 * ทำหน้าที่:
 *  1. รับข้อมูลจากฟอร์มผ่าน HTTP POST ($_POST)
 *  2. ตรวจสอบความถูกต้องของข้อมูลฝั่ง Server (Server-Side Validation)
 *  3. แสดงผลข้อมูลที่ส่งมาอย่างปลอดภัยโดยใช้ htmlspecialchars() เพื่อป้องกัน XSS
 *  4. แสดงป้ายเตือนจำลองอย่างโปร่งใสตามข้อกำหนด (ยังไม่มีการบันทึกจริงลง MySQL/Database)
 */

// ฟังก์ชันสำหรับล้างข้อมูลและป้องกัน XSS
if (!function_exists('safe_output')) {
    function safe_output($data) {
        if ($data === null) return '';
        return htmlspecialchars(trim((string)$data), ENT_QUOTES, 'UTF-8');
    }
}

// ตรวจสอบว่าเป็นการส่งข้อมูลผ่าน HTTP POST หรือไม่
$is_post = ($_SERVER["REQUEST_METHOD"] === "POST");

$form_type = isset($_POST['form_type']) ? trim($_POST['form_type']) : '';
$errors = [];
$success_title = "";
$data_summary = [];

// ตรวจสอบข้อมูลเมื่อมีการส่งแบบ POST
if ($is_post) {
    switch ($form_type) {

        // ====================================================================
        // 1. ฟอร์มเพิ่ม / แก้ไขข้อมูลต้นไม้ (Plant Form)
        // ====================================================================
        case 'plant':
            $success_title = "บันทึกข้อมูลต้นไม้ (ฝั่ง Server)";
            $plant_name     = isset($_POST['plant_name']) ? trim($_POST['plant_name']) : '';
            $plant_type     = isset($_POST['plant_type']) ? trim($_POST['plant_type']) : '';
            $plant_date     = isset($_POST['plant_date']) ? trim($_POST['plant_date']) : '';
            $plant_location = isset($_POST['plant_location']) ? trim($_POST['plant_location']) : '';
            $plant_icon     = isset($_POST['plant_icon']) ? trim($_POST['plant_icon']) : '🪴';
            $plant_id       = isset($_POST['plant_id']) ? trim($_POST['plant_id']) : '';

            // Server-side Validation
            if (empty($plant_name)) {
                $errors[] = "กรุณากรอกชื่อต้นไม้ (plant_name)";
            } elseif (mb_strlen($plant_name, 'UTF-8') < 2) {
                $errors[] = "ชื่อต้นไม้ต้องมีความยาวอย่างน้อย 2 ตัวอักษร";
            }

            if (empty($plant_type)) {
                $errors[] = "กรุณาเลือกชนิดต้นไม้ (plant_type)";
            }

            if (empty($plant_date)) {
                $errors[] = "กรุณาระบุวันที่เริ่มปลูก (plant_date)";
            } elseif (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $plant_date)) {
                $errors[] = "รูปแบบวันที่เริ่มปลูกไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)";
            }

            if (empty($plant_location)) {
                $errors[] = "กรุณาระบุตำแหน่งที่วางต้นไม้ (plant_location)";
            }

            if (empty($errors)) {
                $data_summary = [
                    "ประเภทการทำงาน" => empty($plant_id) ? "เพิ่มต้นไม้ใหม่" : "แก้ไขต้นไม้เดิม (รหัส: $plant_id)",
                    "ไอคอนรูปจำลอง" => $plant_icon,
                    "ชื่อต้นไม้" => $plant_name,
                    "ชนิดต้นไม้" => $plant_type,
                    "วันที่เริ่มปลูก" => $plant_date,
                    "ตำแหน่งที่วาง" => $plant_location
                ];
            }
            break;

        // ====================================================================
        // 2. ฟอร์มตั้งตารางกิจกรรมดูแล (Schedule Form)
        // ====================================================================
        case 'schedule':
            $success_title = "ตั้งตารางกิจกรรมดูแลต้นไม้ (ฝั่ง Server)";
            $plant_id      = isset($_POST['plant_id']) ? trim($_POST['plant_id']) : '';
            $activity_type = isset($_POST['activity_type']) ? trim($_POST['activity_type']) : '';
            $due_date      = isset($_POST['due_date']) ? trim($_POST['due_date']) : '';
            $due_time      = isset($_POST['due_time']) ? trim($_POST['due_time']) : '';
            $note          = isset($_POST['note']) ? trim($_POST['note']) : '';

            // Server-side Validation
            if (empty($plant_id)) {
                $errors[] = "กรุณาเลือกต้นไม้ที่ต้องการดูแล (plant_id)";
            }

            if (empty($activity_type)) {
                $errors[] = "กรุณาเลือกประเภทกิจกรรม (activity_type)";
            }

            if (empty($due_date)) {
                $errors[] = "กรุณากำหนดวันที่ดูแล (due_date)";
            } elseif (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $due_date)) {
                $errors[] = "รูปแบบวันที่ดูแลไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)";
            }

            if (empty($due_time)) {
                $errors[] = "กรุณากำหนดเวลาดูแล (due_time)";
            }

            if (empty($errors)) {
                $data_summary = [
                    "รหัสต้นไม้ที่เลือก" => $plant_id,
                    "ประเภทกิจกรรม" => $activity_type,
                    "วันที่ต้องทำ" => $due_date,
                    "เวลาที่กำหนด" => $due_time . " น.",
                    "หมายเหตุเพิ่มเติม" => !empty($note) ? $note : "ไม่มีหมายเหตุ"
                ];
            }
            break;

        // ====================================================================
        // 3. ฟอร์มบันทึกสุขภาพต้นไม้ (Health Log Form)
        // ====================================================================
        case 'health':
            $success_title = "บันทึกสุขภาพต้นไม้ (ฝั่ง Server)";
            $plant_id    = isset($_POST['plant_id']) ? trim($_POST['plant_id']) : '';
            $health_date = isset($_POST['health_date']) ? trim($_POST['health_date']) : '';
            $symptom     = isset($_POST['symptom']) ? trim($_POST['symptom']) : '';
            $health_note = isset($_POST['health_note']) ? trim($_POST['health_note']) : '';

            // Server-side Validation
            if (empty($plant_id)) {
                $errors[] = "กรุณาเลือกต้นไม้ที่พบอาการผิดปกติ (plant_id)";
            }

            if (empty($health_date)) {
                $errors[] = "กรุณาระบุวันที่พบอาการ (health_date)";
            } elseif (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $health_date)) {
                $errors[] = "รูปแบบวันที่พบอาการไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)";
            }

            if (empty($symptom)) {
                $errors[] = "กรุณาเลือกหรือระบุอาการที่พบ (symptom)";
            }

            if (empty($health_note)) {
                $errors[] = "กรุณากรอกรายละเอียดหรือหมายเหตุอาการ (health_note)";
            }

            if (empty($errors)) {
                $data_summary = [
                    "รหัสต้นไม้" => $plant_id,
                    "วันที่พบอาการ" => $health_date,
                    "อาการที่สังเกตพบ" => $symptom,
                    "รายละเอียด / หมายเหตุ" => $health_note,
                    "คำแนะนำทั่วไป" => "คำแนะนำเบื้องต้น: สังเกตความชื้นและการระบายน้ำ ไม่ใช่การวินิจฉัยโรคพืชแบบยืนยัน"
                ];
            }
            break;

        // ====================================================================
        // 4. ฟอร์มเข้าสู่ระบบ (Login Form)
        // ====================================================================
        case 'login':
            $success_title = "เข้าสู่ระบบ (ฝั่ง Server)";
            $email    = isset($_POST['email']) ? trim($_POST['email']) : '';
            $password = isset($_POST['password']) ? trim($_POST['password']) : '';

            // Server-side Validation
            if (empty($email)) {
                $errors[] = "กรุณากรอกอีเมล (email)";
            } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $errors[] = "รูปแบบอีเมลไม่ถูกต้อง (ตัวอย่าง: user@example.com)";
            }

            if (empty($password)) {
                $errors[] = "กรุณากรอกรหัสผ่าน (password)";
            } elseif (strlen($password) < 6) {
                $errors[] = "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร";
            }

            if (empty($errors)) {
                $data_summary = [
                    "อีเมลที่เข้าสู่ระบบ" => $email,
                    "สถานะรหัสผ่าน" => "ตรวจสอบความยาวผ่านเกณฑ์ (" . strlen($password) . " ตัวอักษร)",
                    "สถานะการยืนยันตัวตน" => "ผ่านการตรวจสอบข้อมูลเบื้องต้นฝั่ง Server (จำลอง)"
                ];
            }
            break;

        // ====================================================================
        // 5. ฟอร์มสมัครสมาชิก (Register Form)
        // ====================================================================
        case 'register':
            $success_title = "สมัครสมาชิกผู้ใช้ใหม่ (ฝั่ง Server)";
            $username         = isset($_POST['username']) ? trim($_POST['username']) : '';
            $email            = isset($_POST['email']) ? trim($_POST['email']) : '';
            $password         = isset($_POST['password']) ? trim($_POST['password']) : '';
            $confirm_password = isset($_POST['confirm_password']) ? trim($_POST['confirm_password']) : '';

            // Server-side Validation
            if (empty($username)) {
                $errors[] = "กรุณากรอกชื่อผู้ใช้ (username)";
            } elseif (mb_strlen($username, 'UTF-8') < 2) {
                $errors[] = "ชื่อผู้ใช้ต้องมีความยาวอย่างน้อย 2 ตัวอักษร";
            }

            if (empty($email)) {
                $errors[] = "กรุณากรอกอีเมล (email)";
            } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $errors[] = "รูปแบบอีเมลไม่ถูกต้อง";
            }

            if (empty($password)) {
                $errors[] = "กรุณากำหนดรหัสผ่าน (password)";
            } elseif (strlen($password) < 6) {
                $errors[] = "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร";
            }

            if (empty($confirm_password)) {
                $errors[] = "กรุณายืนยันรหัสผ่าน (confirm_password)";
            } elseif ($password !== $confirm_password) {
                $errors[] = "รหัสผ่านทั้งสองช่องไม่ตรงกัน";
            }

            if (empty($errors)) {
                $data_summary = [
                    "ชื่อผู้ใช้ (Username)" => $username,
                    "อีเมล (Email)" => $email,
                    "สถานะความปลอดภัยรหัสผ่าน" => "รหัสผ่านและยืนยันรหัสผ่านตรงกัน ปลอดภัย",
                    "เวลาที่ประมวลผล" => date('Y-m-d H:i:s')
                ];
            }
            break;

        // ====================================================================
        // 6. ฟอร์มเลื่อนกำหนดการดูแล (Reschedule Form)
        // ====================================================================
        case 'reschedule':
            $success_title = "เลื่อนกำหนดการดูแล (ฝั่ง Server)";
            $task_id  = isset($_POST['task_id']) ? trim($_POST['task_id']) : '';
            $new_date = isset($_POST['new_date']) ? trim($_POST['new_date']) : '';
            $new_time = isset($_POST['new_time']) ? trim($_POST['new_time']) : '';

            if (empty($new_date)) {
                $errors[] = "กรุณากำหนดวันที่ใหม่ (new_date)";
            }
            if (empty($new_time)) {
                $errors[] = "กรุณากำหนดเวลาใหม่ (new_time)";
            }

            if (empty($errors)) {
                $data_summary = [
                    "รหัสกิจกรรม" => $task_id,
                    "กำหนดวันใหม่" => $new_date,
                    "กำหนดเวลาใหม่" => $new_time . " น."
                ];
            }
            break;

        default:
            $errors[] = "ไม่พบประเภทฟอร์มที่ระบุ หรือไม่มีค่า form_type";
            break;
    }
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>ผลการประมวลผลฟอร์มด้วย PHP - Plantory</title>

  <!-- Google Fonts: Prompt & Sarabun -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Prompt:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Sarabun:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">

  <!-- โหลดสไตล์หลักและ Responsive ให้ตรงกับ UI เดิมของระบบ -->
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/responsive.css">
</head>
<body>

  <!-- แถบแจ้งเตือนโหมดจำลอง (Prototype Warning Banner) -->
  <div class="prototype-banner" role="status" aria-live="polite">
    <span class="pill">PHP Backend Handler</span>
    <span>โหมดประมวลผลฝั่ง Server (Vanilla PHP) — ตรวจสอบข้อมูลแล้ว แต่ยังไม่มีการเชื่อมต่อ MySQL/Database จริง</span>
  </div>

  <!-- Header แถบหัวระบบตาม UI เดิม -->
  <header class="app-header">
    <div class="header-inner">
      <a href="index.php" class="brand" title="กลับหน้าหลัก">
        <svg class="brand-svg-logo" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M50 14L16 42V84H84V42L50 14Z" stroke="#48b868" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M50 74C36 70 26 55 33 40C43 38 56 46 50 74Z" fill="#72be88" stroke="#389e58" stroke-width="1.8"/>
          <path d="M50 74C54 60 67 48 77 48C79 62 65 74 50 74Z" fill="#9de2b0" stroke="#389e58" stroke-width="1.8"/>
          <path d="M50 74V54" stroke="#2e7d4a" stroke-width="2.2" stroke-linecap="round"/>
        </svg>
        <div class="brand-text-group">
          <span class="brand-name">Plantory</span>
          <span class="brand-tagline">PHP Server Processing</span>
        </div>
      </a>
      <div class="header-actions">
        <a href="index.php" class="btn btn-sm btn-outline">← กลับหน้าหลัก</a>
      </div>
    </div>
  </header>

  <!-- ส่วนแสดงผลข้อมูลหลัก (Main Content) -->
  <main class="app-container" style="max-width: 680px; margin: 20px auto; padding: 16px;">

    <?php if (!$is_post): ?>
      <!-- กรณีผู้ใช้เปิดไฟล์ process_form.php ตรงๆ โดยไม่ได้ส่งฟอร์ม POST มา -->
      <div class="card" style="text-align: center; padding: 32px 20px;">
        <div style="font-size: 54px; margin-bottom: 12px;">🌿</div>
        <h2 class="card-title" style="color: var(--color-green-dark); font-size: 24px;">ไม่พบข้อมูลส่งมาจากฟอร์ม</h2>
        <p style="color: var(--text-muted); margin-bottom: 24px; line-height: 1.6;">
          หน้านี้เป็น PHP Form Handler สำหรับรับค่าจากฟอร์มผ่าน HTTP POST Method<br>
          กรุณากลับไปที่หน้าหลักแล้วทดลองกรอกข้อมูลในแบบฟอร์มเพื่อส่งค่ามาทดสอบครับ
        </p>
        <a href="index.php" class="btn btn-primary" style="display: inline-block;">← ไปยังหน้าหลัก Plantory</a>
      </div>

    <?php elseif (!empty($errors)): ?>
      <!-- กรณีเกิดข้อผิดพลาดในการตรวจสอบข้อมูลฝั่ง Server (Server-Side Validation Failed) -->
      <div class="card" style="border: 2px solid var(--status-overdue-border); background: var(--status-overdue-bg);">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
          <span style="font-size: 32px;">⚠️</span>
          <div>
            <h2 style="color: var(--status-overdue-text); font-size: 22px; margin: 0;">พบข้อผิดพลาดในการตรวจสอบข้อมูลฝั่ง Server</h2>
            <div style="font-size: 14.5px; color: var(--text-muted); margin-top: 2px;">(Server-Side Validation by Vanilla PHP)</div>
          </div>
        </div>

        <ul style="color: var(--status-overdue-text); padding-left: 24px; margin: 16px 0; line-height: 1.7; font-size: 16px;">
          <?php foreach ($errors as $err): ?>
            <li><strong><?php echo safe_output($err); ?></strong></li>
          <?php endforeach; ?>
        </ul>

        <div style="margin-top: 20px; display: flex; gap: 10px;">
          <button type="button" class="btn btn-secondary" onclick="window.history.back()">← กลับไปแก้ไขข้อมูลในฟอร์ม</button>
          <a href="index.php" class="btn btn-outline">ไปยังหน้าหลัก</a>
        </div>
      </div>

    <?php else: ?>
      <!-- กรณีผ่านการตรวจสอบข้อมูลสำเร็จ (Validation Passed) -->

      <!-- กล่องแจ้งเตือนความโปร่งใสตามข้อกำหนด (ห้ามอ้างว่าบันทึกจริง) -->
      <div class="card" style="background: linear-gradient(135deg, #1b4d2e 0%, #389e58 100%); color: #fff; margin-bottom: 18px; border: none; box-shadow: var(--shadow-md);">
        <div style="display: flex; align-items: flex-start; gap: 14px;">
          <span style="font-size: 38px;">✅</span>
          <div>
            <h2 style="font-size: 22px; font-weight: 700; color: #fff; margin: 0 0 6px 0;"><?php echo safe_output($success_title); ?></h2>
            <p style="font-size: 15.5px; opacity: 0.95; line-height: 1.6; margin: 0;">
              ระบบ PHP ฝั่ง Server ได้รับและตรวจสอบข้อมูลเรียบร้อยแล้ว ทุกฟิลด์ผ่านเกณฑ์ความปลอดภัย
            </p>
          </div>
        </div>
      </div>

      <!-- ป้ายเตือนสำคัญ: ยังไม่มี Database จริง -->
      <div class="prototype-notice-box" style="margin-bottom: 18px; font-size: 15px; border-left: 4px solid #f59e0b;">
        <span style="font-size: 22px;">ℹ️</span>
        <div>
          <strong>ข้อกำหนดด้านความโปร่งใส (Prototype Constraint):</strong>
          ข้อมูลที่ปรากฏด้านล่างนี้ เป็นการรับค่าและแสดงผลทดสอบผ่านตัวแปร <code>$_POST</code> ฝั่ง Server เท่านั้น 
          <span style="color: var(--status-overdue-text); font-weight: 700;">ยังไม่มีการบันทึกจริงลงในระบบฐานข้อมูล (MySQL หรือ Database อื่นๆ)</span>
        </div>
      </div>

      <!-- การ์ดแสดงผลข้อมูลที่ผู้ใช้ส่งมา (ปลอดภัยด้วย htmlspecialchars) -->
      <div class="card" style="margin-bottom: 18px;">
        <div class="card-title" style="display: flex; justify-content: space-between; align-items: center;">
          <span>📋 ข้อมูลที่ Server ได้รับ (ผ่าน htmlspecialchars)</span>
          <span class="badge badge-done">POST Validated</span>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 16px;">
          <tbody>
            <?php foreach ($data_summary as $label => $val): ?>
              <tr style="border-bottom: 1px solid var(--border-color);">
                <td style="padding: 12px 8px; font-weight: 600; color: var(--color-green-dark); width: 40%; vertical-align: top;">
                  <?php echo safe_output($label); ?>
                </td>
                <td style="padding: 12px 8px; color: var(--text-main); word-break: break-word;">
                  <?php echo safe_output($val); ?>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>

      <!-- สรุปตัวแปรที่รับมาทางเทคนิค สำหรับการเรียนรู้ (Technical Inspector) -->
      <div class="card" style="background: var(--bg-surface-alt); border: 1px dashed var(--border-color); margin-bottom: 24px;">
        <h4 style="color: var(--color-green-dark); font-size: 16.5px; margin-bottom: 8px;">🔍 สรุปข้อมูลทางเทคนิคสำหรับนักพัฒนา (PHP Developer Inspector)</h4>
        <div style="font-size: 14.5px; color: var(--text-muted); line-height: 1.6;">
          <div>• <strong>Request Method:</strong> <code><?php echo safe_output($_SERVER['REQUEST_METHOD']); ?></code></div>
          <div>• <strong>Form Type:</strong> <code><?php echo safe_output($form_type); ?></code></div>
          <div>• <strong>XSS Protection:</strong> ข้อมูลทั้งหมดถูกกรองผ่าน <code>htmlspecialchars(..., ENT_QUOTES, 'UTF-8')</code> เรียบร้อยแล้ว</div>
          <div>• <strong>Server Time:</strong> <?php echo date('Y-m-d H:i:s'); ?></div>
        </div>
      </div>

      <!-- ปุ่มดำเนินการต่อ -->
      <div style="display: flex; gap: 12px; justify-content: center;">
        <a href="index.php" class="btn btn-primary" style="flex: 1; text-align: center;">← กลับไปยังแอปพลิเคชัน Plantory</a>
        <button type="button" class="btn btn-secondary" onclick="window.history.back()">กรอกฟอร์มอีกครั้ง</button>
      </div>

    <?php endif; ?>

  </main>

  <footer style="text-align: center; padding: 24px 16px; color: var(--text-muted); font-size: 14px;">
    ระบบดูแลต้นไม้ส่วนตัว Plantory • พัฒนาด้วย HTML5, CSS3, JavaScript และ Vanilla PHP
  </footer>

</body>
</html>
