/**
 * ระบบดูแลต้นไม้ส่วนตัว (Plant Care System)
 * ข้อมูลจำลอง (Mock Data) สำหรับทดสอบ Frontend Prototype
 * หมายเหตุ: ระบบนี้ทำงานฝั่ง Client-side เท่านั้น ยังไม่มีระบบ Backend และ Database จริง
 */

const INITIAL_MOCK_DATA = {
  currentUser: {
    id: "usr_01",
    name: "ปิยธิดา (ผู้ใช้ตัวอย่าง)",
    email: "piyathida@example.com",
    joinedDate: "2026-10-01",
    avatar: "🌿"
  },

  plants: [
    {
      id: "plt_01",
      name: "มอนสเตอร่า",
      scientificName: "Monstera deliciosa",
      type: "ไม้ใบ",
      plantDate: "2026-10-01",
      location: "ห้องนั่งเล่น",
      image: "🪴",
      careTips: {
        light: "แสงรำไร ไม่โดนแดดจัดโดยตรง (ห้ามวางแดดบ่าย)",
        water: "รดน้ำเมื่อผิวดินแห้ง 2-3 วัน/ครั้ง ตรวจดินก่อนรดน้ำ",
        fertilizer: "ใส่ปุ๋ยบำรุงใบสูตรเสมอเดือนละ 1 ครั้ง",
        note: "คำแนะนำทั่วไป: ความต้องการน้ำและแสงอาจเปลี่ยนไปตามฤดูกาลและตำแหน่งวาง"
      }
    },
    {
      id: "plt_02",
      name: "ลิ้นมังกร",
      scientificName: "Sansevieria trifasciata",
      type: "ไม้อวบน้ำ",
      plantDate: "2026-09-15",
      location: "ระเบียง",
      image: "🌿",
      careTips: {
        light: "แสงแดดส่องถึง รำไรถึงแดดปานกลาง ทนแดดได้ดี",
        water: "รดน้ำสัปดาห์ละ 1 ครั้ง หรือเมื่อดินแห้งสนิท ระวังน้ำขัง",
        fertilizer: "ใส่ปุ๋ยละลายช้าทุก 2-3 เดือน",
        note: "คำแนะนำทั่วไป: ทนแล้งได้ดี ควรรดน้ำที่โคนต้น หลีกเลี่ยงน้ำขังในกาบใบ"
      }
    },
    {
      id: "plt_03",
      name: "กวักมรกต",
      scientificName: "Zamioculcas zamiifolia",
      type: "ไม้ใบ",
      plantDate: "2026-10-20",
      location: "โต๊ะทำงาน",
      image: "🌱",
      careTips: {
        light: "แสงน้อย ปลูกในห้องแอร์ได้ แดดรำไรหรือแสงไฟนีออน",
        water: "รดน้ำ 7-10 วัน/ครั้ง ไม่ต้องการน้ำมาก ลำต้นสะสมน้ำได้ดี",
        fertilizer: "ใส่ปุ๋ยสูตรเสมอเจือจางเดือนละ 1 ครั้ง",
        note: "คำแนะนำทั่วไป: ระวังอย่ารดน้ำบ่อยเกินไปเพราะหัวและรากอาจเน่าได้ง่าย"
      }
    },
    {
      id: "plt_04",
      name: "เดหลี",
      scientificName: "Spathiphyllum wallisii",
      type: "ไม้ดอก",
      plantDate: "2026-11-01",
      location: "ห้องนอน",
      image: "🌸",
      careTips: {
        light: "แสงรำไร อากาศถ่ายเท ไม่ชอบแดดแรงเพราะใบจะไหม้",
        water: "รดน้ำเมื่อหน้าดินเริ่มแห้ง (3-4 วัน/ครั้ง) ชอบความชื้น",
        fertilizer: "ใส่ปุ๋ยเร่งดอกเจือจางทุก 2-4 สัปดาห์",
        note: "คำแนะนำทั่วไป: ช่วยฟอกอากาศได้ดี หากใบเริ่มสลดแสดงว่าขาดน้ำ"
      }
    }
  ],

  schedules: [
    {
      id: "sch_01",
      plantId: "plt_01",
      plantName: "มอนสเตอร่า",
      activityType: "รดน้ำ",
      dueDate: "2026-11-16",
      dueTime: "08:00",
      status: "overdue", // overdue | today | upcoming | done
      note: "รดน้ำที่โคนต้น เช็ดฝุ่นบนใบ"
    },
    {
      id: "sch_02",
      plantId: "plt_01",
      plantName: "มอนสเตอร่า",
      activityType: "รดน้ำ",
      dueDate: "2026-11-17",
      dueTime: "08:00",
      status: "today",
      note: "ตรวจความชื้นดินก่อนรดน้ำ"
    },
    {
      id: "sch_03",
      plantId: "plt_02",
      plantName: "ลิ้นมังกร",
      activityType: "ใส่ปุ๋ย",
      dueDate: "2026-11-17",
      dueTime: "17:00",
      status: "today",
      note: "ใส่ปุ๋ยละลายช้าประมาณ 5-10 เม็ด"
    },
    {
      id: "sch_04",
      plantId: "plt_03",
      plantName: "กวักมรกต",
      activityType: "ตัดแต่งกิ่ง",
      dueDate: "2026-11-19",
      dueTime: "09:30",
      status: "upcoming",
      note: "ตัดก้านใบเก่าที่เหี่ยวเฉาออก"
    },
    {
      id: "sch_05",
      plantId: "plt_02",
      plantName: "ลิ้นมังกร",
      activityType: "รดน้ำ",
      dueDate: "2026-11-15",
      dueTime: "08:30",
      status: "done",
      completedAt: "2026-11-15 08:45",
      note: "รดน้ำช่วงเช้า เรียบร้อยดี"
    }
  ],

  careHistories: [
    {
      id: "his_01",
      plantId: "plt_01",
      plantName: "มอนสเตอร่า",
      date: "2026-11-03",
      activityType: "รดน้ำ",
      note: "รดน้ำช่วงเช้าและฉีดพ่นละอองน้ำเพิ่มความชื้น",
      hasImage: false
    },
    {
      id: "his_02",
      plantId: "plt_02",
      plantName: "ลิ้นมังกร",
      date: "2026-11-01",
      activityType: "ใส่ปุ๋ย",
      note: "ใส่ปุ๋ยละลายช้ารอบโคนต้น",
      hasImage: true,
      imageCaption: "ภาพหลังใส่ปุ๋ย"
    },
    {
      id: "his_03",
      plantId: "plt_03",
      plantName: "กวักมรกต",
      date: "2026-10-30",
      activityType: "เปลี่ยนกระถาง",
      note: "เปลี่ยนเป็นกระถางขนาด 8 นิ้ว ใส่ดินก้ามปูผสมกาบมะพร้าวสับ",
      hasImage: false
    },
    {
      id: "his_04",
      plantId: "plt_01",
      plantName: "มอนสเตอร่า",
      date: "2026-10-25",
      activityType: "เช็ดใบ",
      note: "ใช้ผ้าชุบน้ำสะอาดเช็ดฝุ่นบนใบมอนสเตอร่า",
      hasImage: false
    }
  ],

  healthLogs: [
    {
      id: "hl_01",
      plantId: "plt_01",
      plantName: "มอนสเตอร่า",
      date: "2026-11-03",
      symptom: "ใบเหลือง",
      note: "พบใบเหลือง 2 ใบบริเวณโคนต้น คาดว่าระบายน้ำไม่ทัน ให้ลดการรดน้ำลง",
      image: "assets/health_yellow_leaf.svg",
      disclaimer: "บันทึกอาการเบื้องต้น ไม่ใช่การวินิจฉัยโรคพืชที่ยืนยันแน่นอน"
    },
    {
      id: "hl_02",
      plantId: "plt_01",
      plantName: "มอนสเตอร่า",
      date: "2026-10-28",
      symptom: "ใบเหี่ยว",
      note: "ใบมีอาการสลดเล็กน้อยหลังย้ายตำแหน่งรับแดดบ่าย นำกลับเข้าที่ร่มรำไรแล้วดีขึ้น",
      image: "assets/health_wilted_leaf.svg",
      disclaimer: "บันทึกอาการเบื้องต้น ไม่ใช่การวินิจฉัยโรคพืชที่ยืนยันแน่นอน"
    },
    {
      id: "hl_03",
      plantId: "plt_04",
      plantName: "เดหลี",
      date: "2026-11-05",
      symptom: "พบแมลง",
      note: "พบเพลี้ยแป้งสีขาวเล็กน้อยใต้ใบ ใช้สำลีชุบน้ำผสมสบู่อ่อนๆ เช็ดออกเรียบร้อย",
      image: "assets/health_pests.svg",
      disclaimer: "บันทึกอาการเบื้องต้น ไม่ใช่การวินิจฉัยโรคพืชที่ยืนยันแน่นอน"
    }
  ],

  plantCategories: [
    { value: "ไม้ใบ", label: "ไม้ใบ (Foliage)" },
    { value: "ไม้อวบน้ำ", label: "ไม้อวบน้ำ / แคคตัส (Succulent)" },
    { value: "ไม้ดอก", label: "ไม้ดอก (Flowering)" },
    { value: "ไม้ฟอกอากาศ", label: "ไม้ฟอกอากาศ (Air Purifying)" },
    { value: "อื่นๆ", label: "อื่นๆ" }
  ],

  locationOptions: [
    "ห้องนั่งเล่น",
    "ระเบียง",
    "โต๊ะทำงาน",
    "ห้องนอน",
    "ห้องครัว",
    "สวนหน้าบ้าน"
  ],

  activityTypes: [
    { value: "รดน้ำ", icon: "💧", label: "รดน้ำ" },
    { value: "ใส่ปุ๋ย", icon: "🌱", label: "ใส่ปุ๋ย" },
    { value: "ตัดแต่งกิ่ง", icon: "✂️", label: "ตัดแต่งกิ่ง" },
    { value: "เปลี่ยนกระถาง", icon: "🪴", label: "เปลี่ยนกระถาง" },
    { value: "เช็ดใบ", icon: "🍃", label: "เช็ดทำความสะอาดใบ" }
  ],

  symptomOptions: [
    { value: "ใบเหลือง", label: "ใบเหลือง (Yellowing leaves)" },
    { value: "ใบเหี่ยว", label: "ใบเหี่ยว / สลด (Wilting)" },
    { value: "พบแมลง", label: "พบแมลง / เพลี้ย (Pests/Insects)" },
    { value: "ปลายใบไหม้", label: "ปลายใบไหม้ / ใบน้ำตาล (Brown tips)" },
    { value: "ใบร่วงผิดปกติ", label: "ใบร่วงผิดปกติ (Leaf drop)" },
    { value: "อื่นๆ", label: "อาการผิดปกติอื่นๆ" }
  ]
};

// จัดการ State ใน Browser Memory / LocalStorage (Client-side Only)
const STORAGE_KEY = "plantcare_prototype_db_v2";

const MockStore = {
  get: function() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn("Cannot access localStorage, using memory data", e);
    }
    this.reset();
    return JSON.parse(JSON.stringify(INITIAL_MOCK_DATA));
  },

  save: function(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn("LocalStorage save error:", e);
    }
  },

  reset: function() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_DATA));
    } catch (e) {
      console.warn("LocalStorage reset error:", e);
    }
    return JSON.parse(JSON.stringify(INITIAL_MOCK_DATA));
  }
};
