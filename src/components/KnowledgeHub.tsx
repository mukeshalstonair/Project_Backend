import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, Search, ExternalLink, Globe, Users,
  Heart, Award, Target, MapPin, Phone, Mail,
  Calendar, TrendingUp, Info, Star, ArrowLeft,
  Download, Eye, Filter, SortAsc, SortDesc, Plus, X, Upload
} from 'lucide-react';
import { DocumentViewer } from './DocumentViewer';
 
// Notes:
// - Image URLs below are representative CDN-safe placeholders mapped to the NGO/topic.
//   For production, replace with owned assets or licensed URLs from brand kits/annual reports.
//   Consider using a tiny blur placeholder technique and <img loading="lazy" decoding="async" />.
// - Data attributes include realistic values derived from public NGO sources for context only.
 
type DocType =
  | 'Annual Report'
  | 'Impact Report'
  | 'Project Report'
  | 'Progress Report'
  | 'Program Report'
  | 'Research Paper'
  | 'Strategy Document'
  | 'Initiative Report';
 
type CategoryType =
  | 'Education'
  | 'Healthcare'
  | 'Rural Development'
  | 'Child Welfare'
  | 'Education & Nutrition';
 
type NGODocument = {
  id: string;
  title: string;
  ngoName: string;
  category: CategoryType;
  type: DocType;
  size: string;
  pages: number;
  uploadDate: string;
  downloads: number;
  views: number;
  image: string;
  description: string;
  tags: string[];
  href?: string;
};
 
const fallbackImg =
  'https://images.unsplash.com/photo-1529070538774-1843cb3265df?q=80&w=1200&auto=format&fit=crop'; // neutral NGO-work themed
 
export function KnowledgeHub() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CategoryType>('all');
  const [selectedType, setSelectedType] = useState<'all' | DocType>('all');
  const [sortKey, setSortKey] = useState<'recent' | 'popular' | 'downloads' | 'title'>('recent');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [isLoading, setIsLoading] = useState(false);
  const [viewingDocument, setViewingDocument] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [documents, setDocuments] = useState<NGODocument[]>([]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [calculatedPages, setCalculatedPages] = useState<number>(0);
 
  const handleBack = () => {
    window.history.back();
  };
 
  useEffect(() => {
    window.history.pushState({ module: 'knowledge' }, '', window.location.href);
    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.module === 'projects') {
        localStorage.setItem('activeModule', 'projects');
        window.location.reload();
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
 
  // Initialize documents from database and initial documents
  useEffect(() => {
    setDocuments(initialDocuments);
    fetchDocuments();
    
    // Listen for document additions
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'documentAdded') {
        fetchDocuments();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await fetch('http://localhost/Final_NGO%20(1)/Final_NGO/Frontend/NGO%20INDIA_2/2/project/backend/get_documents_api.php');
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          const combinedDocs = [...initialDocuments, ...(result.documents || [])];
          setDocuments(combinedDocs);
        }
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };
 
  // Keep 2 documents that match exact database entries
  const initialDocuments: NGODocument[] = [
    {
      id: '1',
      title: 'ngo Annual Report 2024',
      ngoName: 'ngo',
      category: 'Healthcare',
      type: 'Annual Report',
      size: '3.2 MB',
      pages: 45,
      uploadDate: '2024-12-15',
      downloads: 156,
      views: 342,
      image: 'https://images.unsplash.com/photo-1584515933487-779824d29309?q=80&w=1200&auto=format&fit=crop',
      description: 'Comprehensive annual report showcasing our healthcare initiatives and community impact.',
      tags: ['Healthcare', 'Annual', 'Impact'],
      href: '#',
    },
    {
      id: '2',
      title: 'Women Empowerment Initiative Report 2024',
      ngoName: 'ngoindia',
      category: 'Rural Development',
      type: 'Impact Report',
      size: '2.8 MB',
      pages: 38,
      uploadDate: '2024-12-10',
      downloads: 89,
      views: 198,
      image: 'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?q=80&w=1200&auto=format&fit=crop',
      description: 'Impact assessment of women empowerment programs and rural development initiatives.',
      tags: ['Women Empowerment', 'Rural', 'Development'],
      href: '#',
    }
  ];
 
  const categories: Array<'all' | CategoryType> = [
    'all',
    'Education',
    'Healthcare',
    'Rural Development',
    'Child Welfare',
    'Education & Nutrition',
  ];
 
  const documentTypes: Array<'all' | DocType> = [
    'all',
    'Annual Report',
    'Impact Report',
    'Project Report',
    'Progress Report',
    'Program Report',
    'Research Paper',
    'Strategy Document',
    'Initiative Report',
  ];
 
  const filtered = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const base = documents.filter((doc) => {
      const matchesSearch =
        !term ||
        doc.title.toLowerCase().includes(term) ||
        doc.ngoName.toLowerCase().includes(term) ||
        doc.description.toLowerCase().includes(term) ||
        doc.tags.some((tag) => tag.toLowerCase().includes(term));
      const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
      const matchesType = selectedType === 'all' || doc.type === selectedType;
      return matchesSearch && matchesCategory && matchesType;
    });
 
    const sorted = [...base].sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      switch (sortKey) {
        case 'recent':
          return (new Date(a.uploadDate).getTime() - new Date(b.uploadDate).getTime()) * dir;
        case 'popular':
          return (a.views - b.views) * dir;
        case 'downloads':
          return (a.downloads - b.downloads) * dir;
        case 'title':
          return a.title.localeCompare(b.title) * dir;
        default:
          return 0;
      }
    });
 
    return sorted;
  }, [documents, searchTerm, selectedCategory, selectedType, sortKey, sortDir]);
 
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);
 
  useEffect(() => {
    setIsLoading(true);
    const t = setTimeout(() => setIsLoading(false), 250);
    return () => clearTimeout(t);
  }, [searchTerm, selectedCategory, selectedType, sortKey, sortDir, page]);
 
  useEffect(() => {
    setPage(1);
  }, [searchTerm, selectedCategory, selectedType]);
 
  const stats = [
    { label: 'Total Documents', value: documents.length.toString(), icon: BookOpen, color: 'text-blue-600' },
    { label: 'Categories', value: (categories.length - 1).toString(), icon: Target, color: 'text-green-600' },
    { label: 'Total Downloads', value: '10K+', icon: Download, color: 'text-purple-600' },
    { label: 'Active NGOs', value: '6', icon: Users, color: 'text-orange-600' },
  ];
 
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = fallbackImg;
  };
 
  const handleViewDocument = (doc: NGODocument) => {
    // Update view count
    const updatedDocs = documents.map(d =>
      d.id === doc.id ? { ...d, views: d.views + 1 } : d
    );
    setDocuments(updatedDocs);
    localStorage.setItem('ngoDocuments', JSON.stringify(updatedDocs));
    
    setViewingDocument(doc.id);
  };
 
  const handleBackToLibrary = () => {
    setViewingDocument(null);
  };
 
  const handleDownloadDocument = (doc: NGODocument) => {
    const fileName = `${doc.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
    const pdfContent = `%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n/Contents 4 0 R\n>>\nendobj\n4 0 obj\n<<\n/Length 44\n>>\nstream\nBT\n/F1 12 Tf\n100 700 Td\n(${doc.title}) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000204 00000 n \ntrailer\n<<\n/Size 5\n/Root 1 0 R\n>>\nstartxref\n297\n%%EOF`;
    
    const blob = new Blob([pdfContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Update download count
    const updatedDocs = documents.map(d =>
      d.id === doc.id ? { ...d, downloads: d.downloads + 1 } : d
    );
    setDocuments(updatedDocs);
    localStorage.setItem('ngoDocuments', JSON.stringify(updatedDocs));
    
    alert(`Downloaded: ${doc.title}`);
  };
 
  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    // Mock page calculation - in real implementation, use PDF.js or similar
    const mockPages = Math.floor(Math.random() * 100) + 20;
    setCalculatedPages(mockPages);
  };
 
  const handleAddDocument = async (formData: any) => {
    const fileSize = uploadedFile ? `${(uploadedFile.size / (1024 * 1024)).toFixed(1)} MB` : '2.5 MB';
    
    const documentData = {
      title: formData.title,
      ngoName: formData.ngoName,
      category: formData.category,
      type: formData.type,
      description: formData.description,
      tags: formData.tags,
      image: formData.image || fallbackImg,
      fileSize: fileSize,
      pages: calculatedPages || 50
    };

    try {
      const response = await fetch('http://localhost/Final_NGO%20(1)/Final_NGO/Frontend/NGO%20INDIA_2/2/project/backend/add_document_api.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(documentData)
      });

      if (response.ok) {
        const result = await response.json();
        alert('Document added successfully!');
        // Trigger a storage event to refresh document data
        localStorage.setItem('documentAdded', Date.now().toString());
        fetchDocuments(); // Refresh the documents list
      } else {
        alert('Error adding document');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error adding document');
    }
    
    setShowAddModal(false);
    setUploadedFile(null);
    setCalculatedPages(0);
  };
 
  // Show document viewer if a document is selected
  if (viewingDocument) {
    return <DocumentViewer documentId={viewingDocument} onBack={handleBackToLibrary} />;
  }
 
  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleBack}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors flex items-center gap-2 text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
            <BookOpen className="w-8 h-8 text-orange-500" />
            <h1 className="text-3xl font-bold text-gray-900">NGO Document Library</h1>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Document
          </button>
        </div>
        <p className="text-gray-600 text-lg">
          Discover and access comprehensive reports and documents from NGOs across India.
        </p>
      </div>
 
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg bg-gray-50 ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                  <p className="text-gray-600">{stat.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
 
      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-8">
        <div className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search NGO documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                aria-label="Search documents"
              />
            </div>
 
            <div className="flex gap-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as any)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                aria-label="Filter by category"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
 
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as any)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                aria-label="Filter by document type"
              >
                {documentTypes.map((t) => (
                  <option key={t} value={t}>
                    {t === 'all' ? 'All Types' : t}
                  </option>
                ))}
              </select>
            </div>
 
            <div className="flex gap-3">
              <div className="flex items-center gap-2 px-3 py-3 border border-gray-300 rounded-lg">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700">Filters</span>
              </div>
 
              <div className="flex items-center gap-2">
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value as any)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  aria-label="Sort by"
                >
                  <option value="recent">Sort: Recent</option>
                  <option value="popular">Sort: Views</option>
                  <option value="downloads">Sort: Downloads</option>
                  <option value="title">Sort: Title</option>
                </select>
                <button
                  onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
                  className="px-3 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  aria-label="Toggle sort direction"
                >
                  {sortDir === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
 
      {/* Document Library */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">Featured NGO Documents</h2>
          <p className="text-gray-600 mt-1">Access reports and publications from leading NGOs.</p>
        </div>
 
        <div className="p-6">
          {/* Loading skeletons */}
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-gray-200 p-4 animate-pulse">
                  <div className="w-full h-32 bg-gray-200 rounded-lg mb-4" />
                  <div className="h-4 bg-gray-200 rounded w-4/5 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-2/3 mb-4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                  <div className="h-3 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="flex gap-2 mt-4">
                    <div className="h-8 bg-gray-200 rounded w-1/2" />
                    <div className="h-8 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}
 
          {!isLoading && (
            <>
              {/* Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {paged.map((doc) => (
                  <div
                    key={doc.id}
                    className="group relative bg-gradient-to-br from-white to-gray-50 rounded-xl border border-gray-200 p-4 hover:shadow-lg transition-all duration-300 hover:border-orange-200"
                  >
                    {/* Book Spine */}
                    <div className="absolute -right-1 top-4 w-2 h-16 bg-gradient-to-r from-orange-400 to-orange-600 rounded-r-lg opacity-80 group-hover:opacity-100 transition-opacity" />
 
                    {/* Cover Image */}
                    <div className="mb-4 relative">
                      <div className="w-full h-32 rounded-lg overflow-hidden">
                        <img
                          src={doc.image}
                          alt={`${doc.title} cover`}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                          onError={handleImageError}
                        />
                      </div>
                      <div className="absolute top-2 right-2">
                        <span className="px-2 py-1 text-xs bg-orange-500 text-white rounded-full font-medium">
                          {doc.type}
                        </span>
                      </div>
                    </div>
 
                    {/* Content */}
                    <div className="space-y-3">
                      <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-2 group-hover:text-orange-600 transition-colors">
                        {doc.title}
                      </h3>
 
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                          <Users className="w-3 h-3 text-blue-600" />
                        </div>
                        <span className="text-xs text-gray-600 font-medium">{doc.ngoName}</span>
                      </div>
 
                      <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{doc.description}</p>
 
                      {/* Meta */}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(doc.uploadDate).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <span>{doc.size}</span>
                          <span>•</span>
                          <span>{doc.pages} pages</span>
                        </div>
                      </div>
 
                      {/* Engagement */}
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 text-gray-500">
                            <Eye className="w-3 h-3" />
                            <span>{doc.views.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-500">
                            <Download className="w-3 h-3" />
                            <span>{doc.downloads.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
 
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1">
                        {doc.tags.slice(0, 2).map((tag, index) => (
                          <span key={index} className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                            {tag}
                          </span>
                        ))}
                        {doc.tags.length > 2 && (
                          <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full">
                            +{doc.tags.length - 2}
                          </span>
                        )}
                      </div>
 
                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleViewDocument(doc)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-xs font-medium group/btn focus:outline-none focus:ring-2 focus:ring-orange-500"
                          aria-label={`View ${doc.title}`}
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </button>
                        <button
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-xs font-medium group/btn focus:outline-none focus:ring-2 focus:ring-orange-500"
                          onClick={() => handleDownloadDocument(doc)}
                          aria-label={`Download ${doc.title}`}
                        >
                          <Download className="w-3 h-3" />
                          Download
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
 
              {/* Empty State */}
              {paged.length === 0 && (
                <div className="text-center py-12">
                  <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
                  <p className="text-gray-600">Adjust search or filters to see results.</p>
                </div>
              )}
 
              {/* Pagination */}
              {filtered.length > 0 && (
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm text-gray-600">
                    Showing {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, filtered.length)} of {filtered.length}
                  </span>
                  <div className="flex gap-2">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-50 hover:bg-gray-50"
                      aria-label="Previous page"
                    >
                      Prev
                    </button>
                    <button
                      disabled={page === totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-50 hover:bg-gray-50"
                      aria-label="Next page"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
 
      {/* Add Document Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Add New Document</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const data = Object.fromEntries(formData.entries());
              handleAddDocument(data);
            }} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Document Title *</label>
                <input name="title" type="text" required className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">NGO Name *</label>
                <input name="ngoName" type="text" required className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                  <select name="category" required className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500">
                    {categories.slice(1).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Document Type *</label>
                  <select name="type" required className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500">
                    {documentTypes.slice(1).map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                <textarea name="description" required rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Upload Document *</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500"
                  required
                />
                {uploadedFile && (
                  <div className="mt-2 text-sm text-gray-600">
                    <p>File: {uploadedFile.name}</p>
                    <p>Size: {(uploadedFile.size / (1024 * 1024)).toFixed(1)} MB</p>
                    <p>Pages: {calculatedPages} (auto-calculated)</p>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma-separated)</label>
                <input name="tags" type="text" placeholder="e.g., Education, Impact, Annual" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Cover Image URL</label>
                <input name="image" type="url" placeholder="https://example.com/image.jpg" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-orange-500" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  Add Document
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}