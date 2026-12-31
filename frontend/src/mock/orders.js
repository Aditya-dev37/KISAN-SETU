export const orders = [
  {
    id: "#KS-2026-8801",
    farmerId: "f-101",
    farmerName: "Rameshwar Patil",
    village: "Pimpalgaon Baswant, Nashik",
    buyerId: "c-201",
    buyerName: "Aditi Sharma",
    buyerPhone: "+91 98112 33445",
    deliveryAddress: "Flat 402, Green Meadows, Kothrud, Pune, Maharashtra",
    items: [
      { productId: "prod-001", name: "Nashik Red Onion", quantity: 25, unit: "kg", farmerPrice: 28, logistics: 3, total: 775 }
    ],
    cropNames: "Nashik Red Onion",
    totalAmount: 775,
    farmerSubtotal: 700,
    logisticsTotal: 75,
    status: "Delivered",
    orderDate: "2026-09-01",
    estimatedDelivery: "2026-09-04",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "01 Sep 2026, 10:14 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "01 Sep 2026, 02:30 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "03 Sep 2026, 08:45 AM" },
      { stage: "Delivered", completed: true, timestamp: "04 Sep 2026, 09:30 AM" }
    ]
  },
  {
    id: "#KS-2026-8802",
    farmerId: "f-106",
    farmerName: "Sunita Devi Jadhav",
    village: "Junnar, Pune",
    buyerId: "c-202",
    buyerName: "Rajesh Iyer",
    buyerPhone: "+91 98200 44556",
    deliveryAddress: "12/B, Sai Krupa Society, Govind Nagar, Nashik",
    items: [
      { productId: "prod-002", name: "Junnar Hybrid Tomatoes", quantity: 15, unit: "kg", farmerPrice: 32, logistics: 2, total: 510 },
      { productId: "prod-004", name: "Green Bell Capsicum", quantity: 5, unit: "kg", farmerPrice: 48, logistics: 3, total: 255 }
    ],
    cropNames: "Junnar Hybrid Tomatoes, Green Bell Capsicum",
    totalAmount: 765,
    farmerSubtotal: 720,
    logisticsTotal: 45,
    status: "Dispatched",
    orderDate: "2026-09-03",
    estimatedDelivery: "2026-09-06",
    trackingStage: 3,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "03 Sep 2026, 11:20 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "03 Sep 2026, 04:00 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "04 Sep 2026, 07:15 AM" },
      { stage: "Delivered", completed: false, timestamp: "Pending" }
    ]
  },
  {
    id: "#KS-2026-8803",
    farmerId: "f-108",
    farmerName: "Jagdish Meena",
    village: "Sanwer, Indore",
    buyerId: "c-203",
    buyerName: "Pooja Mehta",
    buyerPhone: "+91 98791 55667",
    deliveryAddress: "701, Sterling Tower, Race Course Road, Rajkot",
    items: [
      { productId: "prod-003", name: "Malwa Table Potatoes (Jyoti)", quantity: 40, unit: "kg", farmerPrice: 22, logistics: 4, total: 1040 }
    ],
    cropNames: "Malwa Table Potatoes (Jyoti)",
    totalAmount: 1040,
    farmerSubtotal: 880,
    logisticsTotal: 160,
    status: "Pending",
    orderDate: "2026-09-04",
    estimatedDelivery: "2026-09-07",
    trackingStage: 2,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "04 Sep 2026, 08:30 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "04 Sep 2026, 10:00 AM" },
      { stage: "Out for Delivery", completed: false, timestamp: "Pending" },
      { stage: "Delivered", completed: false, timestamp: "Pending" }
    ]
  },
  {
    id: "#KS-2026-8804",
    farmerId: "f-102",
    farmerName: "Gurpreet Singh Mann",
    village: "Samrala, Ludhiana",
    buyerId: "c-204",
    buyerName: "Vikramjit Brar",
    buyerPhone: "+91 98141 66778",
    deliveryAddress: "House 184, Model Town, Ludhiana",
    items: [
      { productId: "prod-027", name: "Traditional Basmati 1121 Rice", quantity: 20, unit: "kg", farmerPrice: 92, logistics: 5, total: 1940 }
    ],
    cropNames: "Traditional Basmati 1121 Rice",
    totalAmount: 1940,
    farmerSubtotal: 1840,
    logisticsTotal: 100,
    status: "Delivered",
    orderDate: "2026-08-29",
    estimatedDelivery: "2026-09-01",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "29 Aug 2026, 09:10 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "29 Aug 2026, 03:15 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "31 Aug 2026, 09:00 AM" },
      { stage: "Delivered", completed: true, timestamp: "01 Sep 2026, 11:30 AM" }
    ]
  },
  {
    id: "#KS-2026-8805",
    farmerId: "f-109",
    farmerName: "Chennappa Reddy",
    village: "Malur, Kolar",
    buyerId: "c-205",
    buyerName: "Kavitha Raman",
    buyerPhone: "+91 94440 77889",
    deliveryAddress: "No. 45, 3rd Cross, Indiranagar, Bengaluru",
    items: [
      { productId: "prod-012", name: "Kolar Robust Robusta Banana", quantity: 6, unit: "dozen", farmerPrice: 42, logistics: 4, total: 276 }
    ],
    cropNames: "Kolar Robust Robusta Banana",
    totalAmount: 276,
    farmerSubtotal: 252,
    logisticsTotal: 24,
    status: "Dispatched",
    orderDate: "2026-09-03",
    estimatedDelivery: "2026-09-05",
    trackingStage: 3,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "03 Sep 2026, 01:25 PM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "03 Sep 2026, 05:00 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "04 Sep 2026, 08:10 AM" },
      { stage: "Delivered", completed: false, timestamp: "Pending" }
    ]
  },
  {
    id: "#KS-2026-8806",
    farmerId: "f-112",
    farmerName: "Dineshbhai Rabari",
    village: "Mogri, Anand",
    buyerId: "c-203",
    buyerName: "Pooja Mehta",
    buyerPhone: "+91 98791 55667",
    deliveryAddress: "701, Sterling Tower, Race Course Road, Rajkot",
    items: [
      { productId: "prod-021", name: "Bilona Method Desi Cow Ghee", quantity: 2, unit: "kg", farmerPrice: 750, logistics: 15, total: 1530 }
    ],
    cropNames: "Bilona Method Desi Cow Ghee",
    totalAmount: 1530,
    farmerSubtotal: 1500,
    logisticsTotal: 30,
    status: "Delivered",
    orderDate: "2026-08-31",
    estimatedDelivery: "2026-09-03",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "31 Aug 2026, 04:00 PM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "01 Sep 2026, 09:30 AM" },
      { stage: "Out for Delivery", completed: true, timestamp: "02 Sep 2026, 11:00 AM" },
      { stage: "Delivered", completed: true, timestamp: "03 Sep 2026, 02:45 PM" }
    ]
  },
  {
    id: "#KS-2026-8807",
    farmerId: "f-101",
    farmerName: "Rameshwar Patil",
    village: "Pimpalgaon Baswant, Nashik",
    buyerId: "c-207",
    buyerName: "Deepak Joshi",
    buyerPhone: "+91 98229 99001",
    deliveryAddress: "Plot 89, Tarabai Park, Kolhapur",
    items: [
      { productId: "prod-013", name: "Bhagwa Pomegranate (Anar)", quantity: 10, unit: "kg", farmerPrice: 120, logistics: 6, total: 1260 }
    ],
    cropNames: "Bhagwa Pomegranate (Anar)",
    totalAmount: 1260,
    farmerSubtotal: 1200,
    logisticsTotal: 60,
    status: "Pending",
    orderDate: "2026-09-04",
    estimatedDelivery: "2026-09-07",
    trackingStage: 2,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "04 Sep 2026, 07:45 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "04 Sep 2026, 09:15 AM" },
      { stage: "Out for Delivery", completed: false, timestamp: "Pending" },
      { stage: "Delivered", completed: false, timestamp: "Pending" }
    ]
  },
  {
    id: "#KS-2026-8808",
    farmerId: "f-114",
    farmerName: "Mahadev Shinde",
    village: "Tasgaon, Sangli",
    buyerId: "c-208",
    buyerName: "Meenakshi Sundaram",
    buyerPhone: "+91 98401 11223",
    deliveryAddress: "B-203, Lakeview Residency, Hebbal, Bengaluru",
    items: [
      { productId: "prod-011", name: "Tasgaon Thomson Seedless Grapes", quantity: 8, unit: "kg", farmerPrice: 85, logistics: 5, total: 720 }
    ],
    cropNames: "Tasgaon Thomson Seedless Grapes",
    totalAmount: 720,
    farmerSubtotal: 680,
    logisticsTotal: 40,
    status: "Delivered",
    orderDate: "2026-08-30",
    estimatedDelivery: "2026-09-02",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "30 Aug 2026, 02:15 PM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "31 Aug 2026, 08:30 AM" },
      { stage: "Out for Delivery", completed: true, timestamp: "01 Sep 2026, 10:00 AM" },
      { stage: "Delivered", completed: true, timestamp: "02 Sep 2026, 04:15 PM" }
    ]
  },
  {
    id: "#KS-2026-8809",
    farmerId: "f-110",
    farmerName: "Vasantrao Deshmukh",
    village: "Shirol, Kolhapur",
    buyerId: "c-209",
    buyerName: "Amitabh Verma",
    buyerPhone: "+91 98390 22334",
    deliveryAddress: "88, Civil Lines, Nagpur",
    items: [
      { productId: "prod-020", name: "Fresh Buffalo Whole Milk", quantity: 10, unit: "litre", farmerPrice: 55, logistics: 3, total: 580 },
      { productId: "prod-022", name: "Farm Fresh Soft Malai Paneer", quantity: 2, unit: "kg", farmerPrice: 340, logistics: 10, total: 700 }
    ],
    cropNames: "Fresh Buffalo Whole Milk, Farm Fresh Soft Malai Paneer",
    totalAmount: 1280,
    farmerSubtotal: 1230,
    logisticsTotal: 50,
    status: "Dispatched",
    orderDate: "2026-09-03",
    estimatedDelivery: "2026-09-05",
    trackingStage: 3,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "03 Sep 2026, 06:10 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "03 Sep 2026, 08:30 AM" },
      { stage: "Out for Delivery", completed: true, timestamp: "04 Sep 2026, 06:00 AM" },
      { stage: "Delivered", completed: false, timestamp: "Pending" }
    ]
  },
  {
    id: "#KS-2026-8810",
    farmerId: "f-113",
    farmerName: "Shivkumar Tiwari",
    village: "Ashta, Sehore",
    buyerId: "c-210",
    buyerName: "Karan Johar",
    buyerPhone: "+91 98150 33445",
    deliveryAddress: "Sector 34-A, Chandigarh",
    items: [
      { productId: "prod-025", name: "Sehore Sharbati Golden Wheat", quantity: 50, unit: "kg", farmerPrice: 36, logistics: 4, total: 2000 }
    ],
    cropNames: "Sehore Sharbati Golden Wheat",
    totalAmount: 2000,
    farmerSubtotal: 1800,
    logisticsTotal: 200,
    status: "Pending",
    orderDate: "2026-09-04",
    estimatedDelivery: "2026-09-08",
    trackingStage: 2,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "04 Sep 2026, 09:00 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "04 Sep 2026, 10:15 AM" },
      { stage: "Out for Delivery", completed: false, timestamp: "Pending" },
      { stage: "Delivered", completed: false, timestamp: "Pending" }
    ]
  },
  {
    id: "#KS-2026-8811",
    farmerId: "f-101",
    farmerName: "Rameshwar Patil",
    village: "Pimpalgaon Baswant, Nashik",
    buyerId: "c-201",
    buyerName: "Aditi Sharma",
    buyerPhone: "+91 98112 33445",
    deliveryAddress: "Flat 402, Green Meadows, Kothrud, Pune",
    items: [
      { productId: "prod-006", name: "Country Spinach (Palak)", quantity: 4, unit: "kg", farmerPrice: 20, logistics: 2, total: 88 }
    ],
    cropNames: "Country Spinach (Palak)",
    totalAmount: 88,
    farmerSubtotal: 80,
    logisticsTotal: 8,
    status: "Delivered",
    orderDate: "2026-08-28",
    estimatedDelivery: "2026-08-30",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "28 Aug 2026, 08:00 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "28 Aug 2026, 11:30 AM" },
      { stage: "Out for Delivery", completed: true, timestamp: "29 Aug 2026, 09:00 AM" },
      { stage: "Delivered", completed: true, timestamp: "30 Aug 2026, 12:00 PM" }
    ]
  },
  {
    id: "#KS-2026-8812",
    farmerId: "f-105",
    farmerName: "Mansukhbhai Patel",
    village: "Gondal, Rajkot",
    buyerId: "c-203",
    buyerName: "Pooja Mehta",
    buyerPhone: "+91 98791 55667",
    deliveryAddress: "701, Sterling Tower, Race Course Road, Rajkot",
    items: [
      { productId: "prod-030", name: "Saurashtra Bold Groundnut Kernels", quantity: 10, unit: "kg", farmerPrice: 82, logistics: 5, total: 870 }
    ],
    cropNames: "Saurashtra Bold Groundnut Kernels",
    totalAmount: 870,
    farmerSubtotal: 820,
    logisticsTotal: 50,
    status: "Delivered",
    orderDate: "2026-08-27",
    estimatedDelivery: "2026-08-29",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "27 Aug 2026, 10:00 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "27 Aug 2026, 02:00 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "28 Aug 2026, 08:30 AM" },
      { stage: "Delivered", completed: true, timestamp: "29 Aug 2026, 11:00 AM" }
    ]
  },
  {
    id: "#KS-2026-8813",
    farmerId: "f-101",
    farmerName: "Rameshwar Patil",
    village: "Pimpalgaon Baswant, Nashik",
    buyerId: "c-206",
    buyerName: "Suresh Chandra",
    buyerPhone: "+91 94251 88990",
    deliveryAddress: "56, Scheme 54, Vijay Nagar, Indore",
    items: [
      { productId: "prod-001", name: "Nashik Red Onion", quantity: 30, unit: "kg", farmerPrice: 28, logistics: 3, total: 930 }
    ],
    cropNames: "Nashik Red Onion",
    totalAmount: 930,
    farmerSubtotal: 840,
    logisticsTotal: 90,
    status: "Delivered",
    orderDate: "2026-08-26",
    estimatedDelivery: "2026-08-29",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "26 Aug 2026, 09:30 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "26 Aug 2026, 01:00 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "28 Aug 2026, 07:45 AM" },
      { stage: "Delivered", completed: true, timestamp: "29 Aug 2026, 03:15 PM" }
    ]
  },
  {
    id: "#KS-2026-8814",
    farmerId: "f-106",
    farmerName: "Sunita Devi Jadhav",
    village: "Junnar, Pune",
    buyerId: "c-201",
    buyerName: "Aditi Sharma",
    buyerPhone: "+91 98112 33445",
    deliveryAddress: "Flat 402, Green Meadows, Kothrud, Pune",
    items: [
      { productId: "prod-005", name: "Fresh Green Peas (Matar)", quantity: 5, unit: "kg", farmerPrice: 75, logistics: 4, total: 395 }
    ],
    cropNames: "Fresh Green Peas (Matar)",
    totalAmount: 395,
    farmerSubtotal: 375,
    logisticsTotal: 20,
    status: "Delivered",
    orderDate: "2026-08-25",
    estimatedDelivery: "2026-08-27",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "25 Aug 2026, 08:30 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "25 Aug 2026, 11:00 AM" },
      { stage: "Out for Delivery", completed: true, timestamp: "26 Aug 2026, 09:15 AM" },
      { stage: "Delivered", completed: true, timestamp: "27 Aug 2026, 01:45 PM" }
    ]
  },
  {
    id: "#KS-2026-8815",
    farmerId: "f-104",
    farmerName: "Basavaraj Gowda",
    village: "Navalgund, Dharwad",
    buyerId: "c-205",
    buyerName: "Kavitha Raman",
    buyerPhone: "+91 94440 77889",
    deliveryAddress: "No. 45, 3rd Cross, Indiranagar, Bengaluru",
    items: [
      { productId: "prod-008", name: "Spicy Byadagi Green Chilli", quantity: 6, unit: "kg", farmerPrice: 55, logistics: 4, total: 354 }
    ],
    cropNames: "Spicy Byadagi Green Chilli",
    totalAmount: 354,
    farmerSubtotal: 330,
    logisticsTotal: 24,
    status: "Delivered",
    orderDate: "2026-08-24",
    estimatedDelivery: "2026-08-27",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "24 Aug 2026, 11:00 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "24 Aug 2026, 03:30 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "26 Aug 2026, 08:00 AM" },
      { stage: "Delivered", completed: true, timestamp: "27 Aug 2026, 02:00 PM" }
    ]
  },
  {
    id: "#KS-2026-8816",
    farmerId: "f-101",
    farmerName: "Rameshwar Patil",
    village: "Pimpalgaon Baswant, Nashik",
    buyerId: "c-202",
    buyerName: "Rajesh Iyer",
    buyerPhone: "+91 98200 44556",
    deliveryAddress: "12/B, Sai Krupa Society, Govind Nagar, Nashik",
    items: [
      { productId: "prod-001", name: "Nashik Red Onion", quantity: 50, unit: "kg", farmerPrice: 28, logistics: 3, total: 1550 }
    ],
    cropNames: "Nashik Red Onion",
    totalAmount: 1550,
    farmerSubtotal: 1400,
    logisticsTotal: 150,
    status: "Delivered",
    orderDate: "2026-08-23",
    estimatedDelivery: "2026-08-25",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "23 Aug 2026, 10:15 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "23 Aug 2026, 01:45 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "24 Aug 2026, 09:30 AM" },
      { stage: "Delivered", completed: true, timestamp: "25 Aug 2026, 11:30 AM" }
    ]
  },
  {
    id: "#KS-2026-8817",
    farmerId: "f-103",
    farmerName: "Bhairon Singh Chouhan",
    village: "Tarana, Ujjain",
    buyerId: "c-206",
    buyerName: "Suresh Chandra",
    buyerPhone: "+91 94251 88990",
    deliveryAddress: "56, Scheme 54, Vijay Nagar, Indore",
    items: [
      { productId: "prod-029", name: "Desi Brown Chana (Gram)", quantity: 25, unit: "kg", farmerPrice: 68, logistics: 4, total: 1800 }
    ],
    cropNames: "Desi Brown Chana (Gram)",
    totalAmount: 1800,
    farmerSubtotal: 1700,
    logisticsTotal: 100,
    status: "Delivered",
    orderDate: "2026-08-22",
    estimatedDelivery: "2026-08-25",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "22 Aug 2026, 03:00 PM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "22 Aug 2026, 05:30 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "24 Aug 2026, 08:30 AM" },
      { stage: "Delivered", completed: true, timestamp: "25 Aug 2026, 12:30 PM" }
    ]
  },
  {
    id: "#KS-2026-8818",
    farmerId: "f-115",
    farmerName: "Narasimha Murthy",
    village: "Shikaripura, Shivamogga",
    buyerId: "c-205",
    buyerName: "Kavitha Raman",
    buyerPhone: "+91 94440 77889",
    deliveryAddress: "No. 45, 3rd Cross, Indiranagar, Bengaluru",
    items: [
      { productId: "prod-015", name: "Golden Papaya (Taiwan 786)", quantity: 12, unit: "kg", farmerPrice: 38, logistics: 4, total: 504 }
    ],
    cropNames: "Golden Papaya (Taiwan 786)",
    totalAmount: 504,
    farmerSubtotal: 456,
    logisticsTotal: 48,
    status: "Delivered",
    orderDate: "2026-08-21",
    estimatedDelivery: "2026-08-24",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "21 Aug 2026, 09:45 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "21 Aug 2026, 02:00 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "23 Aug 2026, 08:15 AM" },
      { stage: "Delivered", completed: true, timestamp: "24 Aug 2026, 04:00 PM" }
    ]
  },
  {
    id: "#KS-2026-8819",
    farmerId: "f-101",
    farmerName: "Rameshwar Patil",
    village: "Pimpalgaon Baswant, Nashik",
    buyerId: "c-201",
    buyerName: "Aditi Sharma",
    buyerPhone: "+91 98112 33445",
    deliveryAddress: "Flat 402, Green Meadows, Kothrud, Pune",
    items: [
      { productId: "prod-001", name: "Nashik Red Onion", quantity: 20, unit: "kg", farmerPrice: 28, logistics: 3, total: 620 }
    ],
    cropNames: "Nashik Red Onion",
    totalAmount: 620,
    farmerSubtotal: 560,
    logisticsTotal: 60,
    status: "Delivered",
    orderDate: "2026-08-20",
    estimatedDelivery: "2026-08-22",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "20 Aug 2026, 11:30 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "20 Aug 2026, 03:00 PM" },
      { stage: "Out for Delivery", completed: true, timestamp: "21 Aug 2026, 09:00 AM" },
      { stage: "Delivered", completed: true, timestamp: "22 Aug 2026, 01:15 PM" }
    ]
  },
  {
    id: "#KS-2026-8820",
    farmerId: "f-107",
    farmerName: "Harvinder Singh Sandhu",
    village: "Sunam, Sangrur",
    buyerId: "c-204",
    buyerName: "Vikramjit Brar",
    buyerPhone: "+91 98141 66778",
    deliveryAddress: "House 184, Model Town, Ludhiana",
    items: [
      { productId: "prod-009", name: "Organic Country Cauliflower", quantity: 15, unit: "kg", farmerPrice: 35, logistics: 5, total: 600 }
    ],
    cropNames: "Organic Country Cauliflower",
    totalAmount: 600,
    farmerSubtotal: 525,
    logisticsTotal: 75,
    status: "Delivered",
    orderDate: "2026-08-19",
    estimatedDelivery: "2026-08-21",
    trackingStage: 4,
    trackingTimeline: [
      { stage: "Order Confirmed", completed: true, timestamp: "19 Aug 2026, 08:30 AM" },
      { stage: "Farmer Preparing", completed: true, timestamp: "19 Aug 2026, 11:45 AM" },
      { stage: "Out for Delivery", completed: true, timestamp: "20 Aug 2026, 08:15 AM" },
      { stage: "Delivered", completed: true, timestamp: "21 Aug 2026, 02:40 PM" }
    ]
  }
];
