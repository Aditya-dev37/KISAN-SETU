import { products as initialProducts } from '../mock/products.js';

// In-memory persistence
let productsData = [...initialProducts];

export const getAllProducts = (req, res) => {
  try {
    const { category, search, grade } = req.query;
    let filtered = [...productsData];

    if (category && category !== 'All') {
      filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.farmerName.toLowerCase().includes(q) ||
        p.village.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q)
      );
    }

    if (grade && grade !== 'All') {
      filtered = filtered.filter(p => p.qualityGrade === grade);
    }

    // ─────────────────────────────────────────────
    // INTEGRATION POINT: Product Inventory Database
    // Replace this mock return with a real implementation
    // Project owner will provide: Database connection string,
    // schema definitions, indexing requirements, and read-replica config
    // Do NOT invent credentials, endpoints, model formats, or datasets
    // ─────────────────────────────────────────────
    return res.status(200).json({
      success: true,
      data: filtered,
      total: filtered.length
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch products"
    });
  }
};

export const getProductById = (req, res) => {
  try {
    const { id } = req.params;
    const product = productsData.find(p => p.id === id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product with ID ${id} not found`
      });
    }

    // ─────────────────────────────────────────────
    // INTEGRATION POINT: Product Detail Retrieval
    // Replace this mock return with a real implementation
    // Project owner will provide: SQL/NoSQL query or Cache lookup
    // Do NOT invent credentials, endpoints, model formats, or datasets
    // ─────────────────────────────────────────────
    return res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch product details"
    });
  }
};

export const createProduct = (req, res) => {
  try {
    const {
      name,
      category,
      quantity,
      unit,
      farmerPrice,
      qualityGrade,
      harvestDate,
      description,
      image,
      farmerName,
      village,
      district
    } = req.body;

    if (!name || !quantity || !farmerPrice) {
      return res.status(400).json({
        success: false,
        error: "Product name, quantity, and base price are required"
      });
    }

    const newProduct = {
      id: `prod-${Date.now().toString().slice(-6)}`,
      name,
      category: category || "Vegetables",
      farmerId: "f-101",
      farmerName: farmerName || "Rameshwar Patil",
      village: village || "Pimpalgaon Baswant",
      district: district || "Nashik",
      state: "Maharashtra",
      farmerRating: 4.9,
      farmerVerified: true,
      quantity: Number(quantity),
      unit: unit || "kg",
      farmerPrice: Number(farmerPrice),
      logisticsCharge: Math.round(Number(farmerPrice) * 0.1) || 3,
      distanceKm: 4.2,
      qualityGrade: qualityGrade || "A",
      harvestDate: harvestDate || new Date().toISOString().split('T')[0],
      description: description || "Direct farm harvested produce, graded and quality inspected.",
      image: image || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80"
    };

    // Prepend to in-memory store
    productsData.unshift(newProduct);

    // ─────────────────────────────────────────────
    // INTEGRATION POINT: Product Listing & Object Storage
    // Replace this mock return with a real implementation
    // Project owner will provide: S3/Cloud Storage bucket for images,
    // database insert transaction, and inventory sync webhook
    // Do NOT invent credentials, endpoints, model formats, or datasets
    // ─────────────────────────────────────────────
    return res.status(201).json({
      success: true,
      data: newProduct,
      message: "Product listed successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to create product"
    });
  }
};

export const deleteProduct = (req, res) => {
  try {
    const { id } = req.params;
    const index = productsData.findIndex(p => p.id === id);
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: "Product not found"
      });
    }

    const deleted = productsData.splice(index, 1)[0];
    return res.status(200).json({
      success: true,
      data: deleted,
      message: "Product deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to delete product"
    });
  }
};
