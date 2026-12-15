export type ZoneId = 'overview' | 'south' | 'center' | 'left' | 'right';

export interface MapLocation {
  id: string;
  name: string;
  shortName: string;
  zone: Exclude<ZoneId, 'overview'>;
  zoneLabel: string;
  description: string;
  accentColor: string;
  icon: string;
  /** World anchor point where the 3D landmark sits */
  position: [number, number, number];
  /** Vertical height above position[1] where the floating Thai label hovers */
  labelHeight: number;
  /** Ideal camera eye position when focused */
  cameraPos: [number, number, number];
  /** Ideal OrbitControls target when focused */
  cameraTarget: [number, number, number];
}

export const ZONE_METADATA: Record<
  ZoneId,
  { label: string; badgeClass: string; dotColor: string }
> = {
  overview: {
    label: 'ภาพรวมทั้งหมด',
    badgeClass: 'bg-emerald-600 text-white',
    dotColor: '#059669',
  },
  south: {
    label: 'ด้านหน้า (ทิศใต้)',
    badgeClass: 'bg-amber-600 text-white',
    dotColor: '#d97706',
  },
  center: {
    label: 'โซนกลาง',
    badgeClass: 'bg-pink-600 text-white',
    dotColor: '#db2777',
  },
  left: {
    label: 'โซนซ้าย',
    badgeClass: 'bg-sky-600 text-white',
    dotColor: '#0284c7',
  },
  right: {
    label: 'โซนขวา',
    badgeClass: 'bg-lime-700 text-white',
    dotColor: '#4d7c0f',
  },
};

export const OVERVIEW_CAMERA = {
  position: [0, 27, 36] as [number, number, number],
  target: [0, 0.5, 1] as [number, number, number],
};

export const MAP_LOCATIONS: MapLocation[] = [
  // ===================== ด้านหน้า (ทิศใต้) =====================
  {
    id: 'gate',
    name: 'ประตูทางเข้าชีววิถี',
    shortName: 'ประตูทางเข้า',
    zone: 'south',
    zoneLabel: 'ด้านหน้า (ทิศใต้)',
    description:
      'ซุ้มประตูทางเข้าหลักของศูนย์การเรียนรู้เศรษฐกิจพอเพียง วิทยาลัยเกษตรและเทคโนโลยีพะเยา ประดับเสาหินและโคมไฟต้อนรับผู้เยี่ยมชม',
    accentColor: '#d97706',
    icon: '⛩️',
    position: [0, 0, 16.5],
    labelHeight: 5.3,
    cameraPos: [0, 5.2, 26.5],
    cameraTarget: [0, 2.2, 16.2],
  },
  {
    id: 'sign-chiwawithi',
    name: 'ป้ายชื่อชีววิถี (เกษตรประณีต)',
    shortName: 'ป้ายชื่อชีววิถี',
    zone: 'south',
    zoneLabel: 'ด้านหน้า (ทิศใต้)',
    description:
      'ป้ายไม้ด้านหน้าทิศใต้แสดงชื่อศูนย์การเรียนรู้เกษตรประณีต "ชีววิถี" ขนาบข้างด้วยแนวต้นไม้ร่มรื่นและรั้วไม้รอบพื้นที่',
    accentColor: '#b45309',
    icon: '🪧',
    position: [-7.5, 0, 15.6],
    labelHeight: 3.7,
    cameraPos: [-7.5, 4.2, 23.5],
    cameraTarget: [-7.5, 1.6, 15.6],
  },
  {
    id: 'south-trees',
    name: 'แนวต้นไม้และรั้วด้านหน้า',
    shortName: 'ต้นไม้ & รั้วหน้า',
    zone: 'south',
    zoneLabel: 'ด้านหน้า (ทิศใต้)',
    description:
      'ต้นไม้ใหญ่ 2 ต้นบริเวณด้านหน้าฝั่งซ้าย พร้อมแนวรั้วไม้สีน้ำตาลอบอุ่นทอดยาวตลอดแนวทิศใต้และเชื่อมต่อทางทิศตะวันออก',
    accentColor: '#15803d',
    icon: '🌳',
    position: [-11.0, 0, 15.2],
    labelHeight: 5.0,
    cameraPos: [-12.5, 6.2, 24.0],
    cameraTarget: [-9.5, 1.8, 15.2],
  },

  // ===================== โซนกลาง =====================
  {
    id: 'welcome-sign',
    name: 'ป้ายยินดีต้อนรับ',
    shortName: 'ป้ายยินดีต้อนรับ',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    description:
      'ป้ายไม้ยินดีต้อนรับผู้เข้าชมตั้งอยู่ริมทางเดินหลักฝั่งขวา ถัดจากประตูทางเข้าสู่ศูนย์การเรียนรู้',
    accentColor: '#ea580c',
    icon: '👋',
    position: [2.5, 0, 13.6],
    labelHeight: 2.9,
    cameraPos: [6.4, 3.6, 18.8],
    cameraTarget: [2.2, 1.2, 13.6],
  },
  {
    id: 'arch-1',
    name: 'ซุ้มพวงชมพู 1 (โซนใต้)',
    shortName: 'ซุ้มพวงชมพู 1',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    description:
      'ซุ้มไม้เลื้อยประดับดอกพวงชมพูสีชมพูสดใสทอดข้ามทางเดินกลาง พร้อมไฟประดับสว่างไสวในยามค่ำคืน',
    accentColor: '#db2777',
    icon: '🌸',
    position: [0, 0, 8.8],
    labelHeight: 4.5,
    cameraPos: [5.5, 4.4, 15.2],
    cameraTarget: [0, 1.9, 8.8],
  },
  {
    id: 'arch-2',
    name: 'ซุ้มพวงชมพู 2 (โซนเหนือ)',
    shortName: 'ซุ้มพวงชมพู 2',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    description:
      'ซุ้มพวงชมพูซุ้มที่สองบริเวณทางเดินช่วงกลาง เชื่อมต่อระหว่างโซนแปลงเกษตรฝั่งซ้ายและสวนฝั่งขวา',
    accentColor: '#ec4899',
    icon: '🌺',
    position: [0, 0, -2.5],
    labelHeight: 4.5,
    cameraPos: [5.5, 4.4, 4.2],
    cameraTarget: [0, 1.9, -2.5],
  },
  {
    id: 'veggie-pots',
    name: 'กระถางผัก 6 กระถาง',
    shortName: 'กระถางผัก 6 กระถาง',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    description:
      'กระถางดินเผาปลูกผักสวนครัวปลอดสารพิษเรียงรายสวยงาม 2 ฝั่งทางเดินกลาง รวมทั้งหมด 6 กระถาง',
    accentColor: '#16a34a',
    icon: '🪴',
    position: [-2.5, 0, 5.2],
    labelHeight: 2.6,
    cameraPos: [3.2, 4.2, 11.2],
    cameraTarget: [0, 0.8, 5.2],
  },

  // ===================== โซนซ้าย (แนวอาคารริมซ้าย + แปลงด้านใน) =====================
  {
    id: 'nursery',
    name: 'โรงเพาะชำ',
    shortName: 'โรงเพาะชำ',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'โรงเรือนหลังคาสีชมพู-ส้ม สำหรับเพาะขยายพันธุ์กล้าไม้และพืชผักสวนครัวเพื่อนำไปปลูกลงแปลงสาธิต',
    accentColor: '#f43f5e',
    icon: '🌱',
    position: [-17.5, 0, 12.2],
    labelHeight: 4.4,
    cameraPos: [-10.2, 5.0, 17.8],
    cameraTarget: [-17.2, 1.5, 12.2],
  },
  {
    id: 'pig-pen',
    name: 'คอกหมู',
    shortName: 'คอกหมู',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'โรงเรือนเลี้ยงสุกรหลังคาสีแดงสดใส พร้อมคอกไม้โปร่งสำหรับเลี้ยงสุกรอินทรีย์และเก็บมูลทำปุ๋ยชีวภาพ',
    accentColor: '#ef4444',
    icon: '🐷',
    position: [-17.5, 0, 8.0],
    labelHeight: 4.3,
    cameraPos: [-10.0, 5.2, 12.8],
    cameraTarget: [-17.2, 1.4, 8.0],
  },
  {
    id: 'microbe-bank',
    name: 'ธนาคารจุลินทรีย์',
    shortName: 'ธนาคารจุลินทรีย์',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'จุดหมักและเก็บรักษาถังน้ำหมักชีวภาพและจุลินทรีย์สังเคราะห์แสงสีน้ำเงินเข้ม สำหรับบำรุงดินและพืชผัก',
    accentColor: '#2563eb',
    icon: '🧪',
    position: [-17.5, 0, 3.8],
    labelHeight: 4.0,
    cameraPos: [-10.5, 4.6, 8.2],
    cameraTarget: [-17.3, 1.3, 3.8],
  },
  {
    id: 'chicken-coop',
    name: 'คอกไก่',
    shortName: 'คอกไก่',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'เล้าไก่ไม้แบบโปร่งอากาศถ่ายเทสะดวก พร้อมไก่พื้นเมืองและไก่ไข่ในระบบเกษตรผสมผสาน',
    accentColor: '#d97706',
    icon: '🐔',
    position: [-17.5, 0, -0.4],
    labelHeight: 4.2,
    cameraPos: [-10.0, 4.8, 4.2],
    cameraTarget: [-17.2, 1.4, -0.4],
  },
  {
    id: 'mushroom-house',
    name: 'โรงเพาะเห็ด',
    shortName: 'โรงเพาะเห็ด',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'โรงเรือนมุงจากทรงจั่วช่วยรักษาความชื้นและอุณหภูมิที่เหมาะสมสำหรับการเปิดดอกเห็ดนางฟ้าและเห็ดฟาง',
    accentColor: '#a16207',
    icon: '🍄',
    position: [-17.5, 0, -4.6],
    labelHeight: 4.3,
    cameraPos: [-10.2, 5.0, 0.2],
    cameraTarget: [-17.2, 1.4, -4.6],
  },
  {
    id: 'cottage',
    name: 'บ้านพัก',
    shortName: 'บ้านพัก',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'บ้านพักหลังคาสีแดงอบอุ่นสำหรับเจ้าหน้าที่และผู้ดูแลประจำศูนย์การเรียนรู้ เปิดไฟหน้าต่างสว่างอบอุ่นในเวลากลางคืน',
    accentColor: '#dc2626',
    icon: '🏡',
    position: [-17.5, 0, -8.8],
    labelHeight: 4.6,
    cameraPos: [-9.8, 5.4, -3.5],
    cameraTarget: [-17.3, 1.6, -8.8],
  },
  {
    id: 'restroom',
    name: 'ห้องน้ำ',
    shortName: 'ห้องน้ำ',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'อาคารห้องน้ำสะอาดโทนสีขาว-ฟ้า บริเวณมุมด้านบนซ้ายของศูนย์การเรียนรู้สำหรับบริการนักศึกษาและผู้เยี่ยมชม',
    accentColor: '#0ea5e9',
    icon: '🚻',
    position: [-17.5, 0, -13.0],
    labelHeight: 4.3,
    cameraPos: [-10.5, 5.0, -7.8],
    cameraTarget: [-17.3, 1.5, -13.0],
  },
  {
    id: 'reception-sala',
    name: 'ซุ้มรับรอง 1',
    shortName: 'ซุ้มรับรอง 1',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'ศาลาไม้ไทยทรงจั่วเปิดโล่งสำหรับนั่งพักผ่อน รับรองคณะศึกษาดูงาน และจัดกิจกรรมแลกเปลี่ยนเรียนรู้',
    accentColor: '#78350f',
    icon: '🛖',
    position: [-8.8, 0, 8.6],
    labelHeight: 4.6,
    cameraPos: [-2.8, 5.0, 14.8],
    cameraTarget: [-8.8, 1.5, 8.6],
  },
  {
    id: 'veggie-plot-1',
    name: 'แปลงผัก 1',
    shortName: 'แปลงผัก 1',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'แปลงผักยกขอบดินร่วนอุดมสมบูรณ์ ปลูกพืชผักอินทรีย์หลากหลายชนิดทั้งกะหล่ำปลี ผักสลัด และแครอท',
    accentColor: '#16a34a',
    icon: '🥬',
    position: [-9.8, 0, 1.5],
    labelHeight: 2.8,
    cameraPos: [-6.5, 5.4, 8.0],
    cameraTarget: [-9.2, 0.5, 1.5],
  },
  {
    id: 'water-tank-1',
    name: 'แทงค์น้ำ 1',
    shortName: 'แทงค์น้ำ 1',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'ถังเก็บน้ำสีน้ำเงินบนโครงเหล็กสูงข้างแปลงผัก 1 ใช้สำหรับระบบน้ำหยดและรดน้ำแปลงเกษตรทั้งหมดในโซนซ้าย',
    accentColor: '#0284c7',
    icon: '🚰',
    position: [-5.4, 0, 1.5],
    labelHeight: 5.5,
    cameraPos: [-1.2, 5.8, 7.6],
    cameraTarget: [-5.6, 2.3, 1.5],
  },
  {
    id: 'frog-pond-1',
    name: 'บ่อเลี้ยงกบ 1',
    shortName: 'บ่อเลี้ยงกบ 1',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'บ่อน้ำวงรีขอบหญ้าเขียวขจี พร้อมใบบัว ดอกบัว และกบตัวน้อยอาศัยอยู่ตามแนวคิดเศรษฐกิจพอเพียง',
    accentColor: '#0d9488',
    icon: '🐸',
    position: [-8.8, 0, -5.0],
    labelHeight: 2.9,
    cameraPos: [-4.2, 5.2, 1.2],
    cameraTarget: [-8.8, 0.3, -5.0],
  },
  {
    id: 'lemongrass-plot-1',
    name: 'แปลงตะไคร้ 1',
    shortName: 'แปลงตะไคร้ 1',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    description:
      'แปลงปลูกตะไคร้ล้อมรั้วไม้เป็นระเบียบบริเวณทิศตะวันตกเฉียงเหนือ ใช้ไล่แมลงตามธรรมชาติและนำไปแปรรูปสมุนไพร',
    accentColor: '#65a30d',
    icon: '🌾',
    position: [-8.8, 0, -11.5],
    labelHeight: 3.1,
    cameraPos: [-4.0, 5.8, -5.2],
    cameraTarget: [-8.8, 0.7, -11.5],
  },

  // ===================== โซนขวา =====================
  {
    id: 'big-tree-1',
    name: 'ต้นไม้ใหญ่ 1',
    shortName: 'ต้นไม้ใหญ่ 1',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    description:
      'ไม้ยืนต้นขนาดใหญ่แผ่กิ่งก้านให้ร่มเงาบริเวณตอนบนฝั่งขวา เป็นจุดร่มรื่นสำคัญของแปลงเกษตร',
    accentColor: '#15803d',
    icon: '🌲',
    position: [6.5, 0, -10.5],
    labelHeight: 7.4,
    cameraPos: [10.5, 7.8, -0.5],
    cameraTarget: [6.5, 2.6, -10.5],
  },
  {
    id: 'lemongrass-5',
    name: 'กอตะไคร้ 5 กอ',
    shortName: 'ตะไคร้ 5 กอ',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    description:
      'กลุ่มกอตะไคร้ 5 กอเรียงตัวเป็นหลุมดินบริเวณใต้ร่มเงาใกล้ต้นไม้ใหญ่ ช่วยคลุมดินและกักเก็บความชุ่มชื้น',
    accentColor: '#84cc16',
    icon: '🌿',
    position: [6.8, 0, -6.5],
    labelHeight: 2.6,
    cameraPos: [10.5, 4.6, -0.2],
    cameraTarget: [6.8, 0.6, -6.5],
  },
  {
    id: 'right-trees-3',
    name: 'กลุ่มต้นไม้ 3 ต้นและลานหญ้า',
    shortName: 'ต้นไม้ 3 ต้น & หญ้า',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    description:
      'แนวต้นไม้ 3 ต้นสลับกอหญ้าเขียวขจีด้านตะวันออกเฉียงเหนือ เพิ่มความหลากหลายทางชีวภาพและกันลมให้สวน',
    accentColor: '#22c55e',
    icon: '🌳',
    position: [15.0, 0, -10.0],
    labelHeight: 5.5,
    cameraPos: [17.5, 7.5, -0.8],
    cameraTarget: [14.8, 2.0, -10.0],
  },
  {
    id: 'veggie-plots-2',
    name: 'แปลงผัก 2 แปลง',
    shortName: 'แปลงผัก 2 แปลง',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    description:
      'แปลงผักอินทรีย์คู่ขนาดใหญ่โซนขวา ปลูกพืชผักหมุนเวียนและพืชสมุนไพรใกล้แหล่งน้ำคลองไส้ไก่',
    accentColor: '#16a34a',
    icon: '🥦',
    position: [9.2, 0, -0.5],
    labelHeight: 2.8,
    cameraPos: [11.5, 5.8, 6.2],
    cameraTarget: [9.2, 0.5, -0.5],
  },
  {
    id: 'banana-trees-3',
    name: 'ต้นกล้วย 3 ต้น',
    shortName: 'ต้นกล้วย 3 ต้น',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    description:
      'ดงกล้วย 3 ต้นใบเขียวกว้างพร้อมเครือกล้วยสีเหลืองและหัวปลี ช่วยเป็นไม้พี่เลี้ยงสร้างความชื้นให้แปลงข้างเคียง',
    accentColor: '#65a30d',
    icon: '🍌',
    position: [15.8, 0, 1.8],
    labelHeight: 5.6,
    cameraPos: [19.8, 6.0, 9.2],
    cameraTarget: [15.8, 2.0, 1.8],
  },
  {
    id: 'chrysanthemum-2',
    name: 'ดอกเก๊กฮวย 2 ที่',
    shortName: 'ดอกเก๊กฮวย 2 ที่',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    description:
      'แปลงดอกเก๊กฮวยสีเหลืองสดใส 2 แปลงข้างต้นกล้วย ดึงดูดแมลงช่วยผสมเกสรและใช้ทำเครื่องดื่มสมุนไพร',
    accentColor: '#eab308',
    icon: '🌼',
    position: [11.7, 0, 4.7],
    labelHeight: 2.5,
    cameraPos: [13.2, 4.2, 10.6],
    cameraTarget: [11.7, 0.6, 4.7],
  },
  {
    id: 'canal',
    name: 'คลองไส้ไก่และรั้วขวา',
    shortName: 'คลองไส้ไก่',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    description:
      'คลองไส้ไก่คดเคี้ยวตามหลักเกษตรทฤษฎีใหม่ช่วยกระจายความชุ่มชื้นทั่วโซนขวา พร้อมสะพานไม้ข้ามคลองและแนวรั้วด้านข้าง',
    accentColor: '#0284c7',
    icon: '💧',
    position: [12.0, 0, 10.6],
    labelHeight: 3.1,
    cameraPos: [13.5, 7.0, 18.8],
    cameraTarget: [11.8, 0.5, 9.8],
  },
];
