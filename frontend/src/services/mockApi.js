// Mock data
let mockProducts = [
  {
    id: 1,
    name: "bag",
    price: 9100,
    description: "a bag which inspires you",
    imageUrl: "",
    rating: 4.5,
    reviews: 1061
  },
  {
    id: 2,
    name: "the notebook",
    price: 9100,
    description: "the diary everyone loves",
    imageUrl: "",
    rating: 4.5,
    reviews: 850
  },
  {
    id: 3,
    name: "sparcle pen",
    price: 9100,
    description: "th perfect pen to gift",
    imageUrl: "",
    rating: 4.8,
    reviews: 1061
  }
];

export const fetchProducts = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data: mockProducts });
    }, 500);
  });
};

export const fetchProduct = (id) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const product = mockProducts.find(p => p.id === parseInt(id));
      if (product) {
        resolve({ data: product });
      } else {
        reject({ response: { status: 404, data: { msg: 'Product not found' } } });
      }
    }, 500);
  });
};

export const createProduct = (newProduct) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const product = {
        id: mockProducts.length + 1,
        ...newProduct
      };
      mockProducts = [...mockProducts, product];
      resolve({ data: product });
    }, 500);
  });
};

export const updateProduct = (id, updatedProduct) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockProducts.findIndex(p => p.id === parseInt(id));
      if (index !== -1) {
        mockProducts[index] = { ...mockProducts[index], ...updatedProduct };
        resolve({ data: mockProducts[index] });
      } else {
        reject({ response: { status: 404, data: { msg: 'Product not found' } } });
      }
    }, 500);
  });
};

export const deleteProduct = (id) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockProducts.findIndex(p => p.id === parseInt(id));
      if (index !== -1) {
        mockProducts = mockProducts.filter(p => p.id !== parseInt(id));
        resolve({ data: { msg: 'Product deleted' } });
      } else {
        reject({ response: { status: 404, data: { msg: 'Product not found' } } });
      }
    }, 500);
  });
};

export const fetchAdminStats = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: {
          totalUsers: 14,
          totalProducts: mockProducts.length
        }
      });
    }, 500);
  });
};