// IndexedDB and LocalStorage persistence for portfolio projects and uploaded images
import ecommerceImage from '../assets/ecommerce.webp';
import erpImage from '../assets/ERP.webp';
import kidzofiImage from '../assets/kidzofi.webp';
import staffingImage from '../assets/Staffing.webp';

const DB_NAME = 'PortfolioImageDB';
const DB_VERSION = 1;
const STORE_NAME = 'images';
const STORAGE_KEY = 'portfolio_custom_projects_v3';
const DEFAULT_PROJECT_IMAGES = {
  kidzofi: kidzofiImage,
  'b2b-ecommerce': ecommerceImage,
  'url-shortener': erpImage,
  'staffing-app': staffingImage,
};

export const DEFAULT_PROJECTS = [
  {
    id: 'kidzofi',
    title: 'Kidzofi',
    description:
      'A full-stack educational web platform built to deliver interactive learning experiences with a responsive, child-friendly interface. Engineered scalable REST APIs, user authentication, and relational data workflows using React, Node.js, PostgreSQL, and Tailwind CSS.',
    alt: 'Kidzofi educational web application interface built with React, Node.js, and PostgreSQL',
    link: 'https://www.kidzofi.com/',
    github: '',
    image: kidzofiImage,
    tags: ['React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
  },
  {
    id: 'b2b-ecommerce',
    title: 'B2B E-commerce Platform',
    description:
      'A production-level B2B e-commerce and shipment tracking platform (befach.com) supporting enterprise authentication, multi-step order workflows, and secure Stripe payment integration. Built with Next.js, Express, MySQL, and REST APIs to handle high-volume wholesale transactions and real-time order tracking.',
    alt: 'Befach B2B E-commerce and shipment tracking platform built with Next.js, Express, and MySQL',
    link: 'https://www.befach.com',
    github: '',
    image: ecommerceImage,
    tags: ['Next.js', 'Express', 'MySQL', 'Stripe API'],
  },
  {
    id: 'url-shortener',
    title: 'Jewellory ERP',
    description:
      'A full-stack jewelry ERP management system designed to streamline inventory tracking, custom order workflows, customer billing, and business analytics. Powered by Node.js, Express, MySQL, Redis caching, and secure REST APIs for fast, reliable daily operations.',
    alt: 'Jewelry ERP dashboard showing inventory tracking, order management, and billing built with Node.js and MySQL',
    link: 'https://jewellary-erp-api.vercel.app/login',
    github: 'https://github.com/123irf',
    image: erpImage,
    tags: ['Node.js', 'MySQL', 'Redis', 'REST API'],
  },
  {
    id: 'staffing-app',
    title: 'Staffing & Manpower Solutions',
    description:
      'A modern staffing and manpower recruitment platform connecting businesses with specialized industry talent through streamlined workforce allocation and interactive client inquiry workflows. Developed with React, JavaScript (ES6+), and Tailwind CSS, and deployed on Vercel for fast, responsive performance.',
    alt: 'Staffing and Manpower Solutions web application built with React and Tailwind CSS',
    link: 'https://staffing-app-nine.vercel.app/',
    github: 'https://github.com/123irf',
    image: staffingImage,
    tags: ['React', 'JavaScript', 'Tailwind CSS', 'Vercel'],
  },
];

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB not supported'));
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function storeImageBlob(key, blob) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(blob, key);
      req.onsuccess = () => resolve(key);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('Failed to store image in IndexedDB:', err);
    throw err;
  }
}

export async function getImageBlob(key) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('Failed to get image from IndexedDB:', err);
    return null;
  }
}

export async function deleteImageBlob(key) {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('Failed to delete image from IndexedDB:', err);
    return false;
  }
}

export async function clearAllStoredImages() {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error('Failed to clear image DB:', err);
    return false;
  }
}

export function loadProjectsFromStorage() {
  try {
    let saved = localStorage.getItem(STORAGE_KEY);
    // Backward compatibility: load previous version if v3 is not yet initialized
    if (!saved) {
      saved = localStorage.getItem('portfolio_custom_projects_v2');
    }

    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const projects = parsed.map((project) => {
          if (
            project.id === 'url-shortener' &&
            project.title?.trim() === 'URL Shortener Application'
          ) {
            return { ...project, title: 'Jewellory ERP' };
          }
          if (
            project.id === 'food-delivery' ||
            project.title === 'Food Delivery App' ||
            project.link?.includes('food-del-rosy-five.vercel.app')
          ) {
            return {
              id: 'staffing-app',
              title: 'Staffing & Manpower Solutions',
              description:
                'Engineered a comprehensive staffing and manpower solutions platform featuring specialized recruitment services, industry workforce allocation, and interactive client inquiry workflows.',
              link: 'https://staffing-app-nine.vercel.app/',
              github: project.github || 'https://github.com/123irf',
              image: project.image || staffingImage,
              tags: ['React', 'JavaScript', 'Tailwind CSS', 'Vercel'],
            };
          }
          const normalizedProject = {
            ...project,
            image: project.image || DEFAULT_PROJECT_IMAGES[project.id] || '',
          };
          delete normalizedProject.video;
          return normalizedProject;
        });

        const filteredProjects = projects.filter((p) => p.id !== 'gmail-inbox-cleaner');

        saveProjectsToStorage(filteredProjects);
        return filteredProjects;
      }
    }
  } catch (err) {
    console.error('Failed to load projects from storage:', err);
  }
  return DEFAULT_PROJECTS;
}

export function saveProjectsToStorage(projects) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (err) {
    console.error('Failed to save projects to storage:', err);
  }
}

export async function resetProjectsStorage() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('portfolio_custom_projects_v2');
    await clearAllStoredImages();
  } catch (err) {
    console.error('Failed to reset storage:', err);
  }
  return DEFAULT_PROJECTS;
}
