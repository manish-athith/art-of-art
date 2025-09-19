/**
 * Search and filter component
 * Provides search functionality and filtering options for crafts
 */

'use client';

import { useState } from 'react';
import { Search, Filter, X } from 'lucide-react';

export function SearchFilters() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    materials: [] as string[],
    techniques: [] as string[],
    priceRange: { min: '', max: '' },
    availability: 'all' as 'all' | 'available' | 'sold',
  });

  const commonMaterials = ['wood', 'metal', 'fabric', 'ceramic', 'glass', 'leather', 'stone'];
  const commonTechniques = ['carving', 'welding', 'sewing', 'pottery', 'blowing', 'weaving', 'forging'];

  const handleMaterialToggle = (material: string) => {
    setFilters(prev => ({
      ...prev,
      materials: prev.materials.includes(material)
        ? prev.materials.filter(m => m !== material)
        : [...prev.materials, material]
    }));
  };

  const handleTechniqueToggle = (technique: string) => {
    setFilters(prev => ({
      ...prev,
      techniques: prev.techniques.includes(technique)
        ? prev.techniques.filter(t => t !== technique)
        : [...prev.techniques, technique]
    }));
  };

  const clearFilters = () => {
    setFilters({
      materials: [],
      techniques: [],
      priceRange: { min: '', max: '' },
      availability: 'all',
    });
    setSearchQuery('');
  };

  const hasActiveFilters = filters.materials.length > 0 || 
    filters.techniques.length > 0 || 
    filters.priceRange.min || 
    filters.priceRange.max || 
    filters.availability !== 'all' ||
    searchQuery;

  return (
    <div className="card">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search Input */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search crafts, artisans, or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-artisan-500 focus:border-transparent"
          />
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="btn-secondary flex items-center space-x-2"
        >
          <Filter className="w-4 h-4" />
          <span>Filters</span>
          {hasActiveFilters && (
            <span className="bg-artisan-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {[filters.materials.length, filters.techniques.length, 
                filters.priceRange.min ? 1 : 0, filters.priceRange.max ? 1 : 0,
                filters.availability !== 'all' ? 1 : 0].reduce((a, b) => a + b, 0)}
            </span>
          )}
        </button>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="btn-secondary flex items-center space-x-2"
          >
            <X className="w-4 h-4" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Materials */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Materials</h3>
              <div className="space-y-2">
                {commonMaterials.map((material) => (
                  <label key={material} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.materials.includes(material)}
                      onChange={() => handleMaterialToggle(material)}
                      className="rounded border-gray-300 text-artisan-600 focus:ring-artisan-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 capitalize">{material}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Techniques */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Techniques</h3>
              <div className="space-y-2">
                {commonTechniques.map((technique) => (
                  <label key={technique} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.techniques.includes(technique)}
                      onChange={() => handleTechniqueToggle(technique)}
                      className="rounded border-gray-300 text-artisan-600 focus:ring-artisan-500"
                    />
                    <span className="ml-2 text-sm text-gray-700 capitalize">{technique}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Price Range</h3>
              <div className="space-y-2">
                <input
                  type="number"
                  placeholder="Min price"
                  value={filters.priceRange.min}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    priceRange: { ...prev.priceRange, min: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <input
                  type="number"
                  placeholder="Max price"
                  value={filters.priceRange.max}
                  onChange={(e) => setFilters(prev => ({
                    ...prev,
                    priceRange: { ...prev.priceRange, max: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>

            {/* Availability */}
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Availability</h3>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="availability"
                    value="all"
                    checked={filters.availability === 'all'}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      availability: e.target.value as 'all' | 'available' | 'sold'
                    }))}
                    className="text-artisan-600 focus:ring-artisan-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">All</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="availability"
                    value="available"
                    checked={filters.availability === 'available'}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      availability: e.target.value as 'all' | 'available' | 'sold'
                    }))}
                    className="text-artisan-600 focus:ring-artisan-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Available</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="availability"
                    value="sold"
                    checked={filters.availability === 'sold'}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      availability: e.target.value as 'all' | 'available' | 'sold'
                    }))}
                    className="text-artisan-600 focus:ring-artisan-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">Sold</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
