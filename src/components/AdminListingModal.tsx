// src/components/AdminListingModal.tsx
import React, { useState } from 'react';
import { Property, Practitioner } from '../types';

interface AdminListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: Property | null;
  practitioners: Practitioner[];
  onSave: (data: Partial<Property>) => void;
}

export const AdminListingModal: React.FC<AdminListingModalProps> = ({
  isOpen,
  onClose,
  property,
  practitioners,
  onSave
}) => {
  const [title, setTitle] = useState(property?.title || '');
  const [price, setPrice] = useState(property?.price || 1250000);
  const [propertyType, setPropertyType] = useState(property?.propertyType || 'House');
  const [suburb, setSuburb] = useState(property?.suburb || 'Haddon');
  const [city, setCity] = useState(property?.city || 'Johannesburg');
  const [bedrooms, setBedrooms] = useState(property?.bedrooms || 3);
  const [bathrooms, setBathrooms] = useState(property?.bathrooms || 2);
  const [floorSize, setFloorSize] = useState(property?.floorSize || '140 m²');
  const [erfSize, setErfSize] = useState(property?.erfSize || '500 m²');
  const [levies, setLevies] = useState(property?.levies || 'R 1 200');
  const [ratesAndTaxes, setRatesAndTaxes] = useState(property?.ratesAndTaxes || 'R 850');
  const [practitionerId, setPractitionerId] = useState(property?.practitionerId || 'PRAC-a475626');
  const [description, setDescription] = useState(property?.description || '');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prac = practitioners.find(p => p.id === practitionerId);
    onSave({
      title,
      price: Number(price),
      formattedPrice: `R ${Number(price).toLocaleString('en-ZA').replace(/,/g, ' ')}`,
      propertyType,
      suburb,
      city,
      bedrooms: Number(bedrooms),
      bathrooms: Number(bathrooms),
      floorSize,
      erfSize,
      levies,
      ratesAndTaxes,
      practitionerId,
      practitionerName: prac?.fullName || 'Henco Du Toit',
      branchId: prac?.branchId || 'BR-GC-01',
      branchName: prac?.branchName || 'Gauteng Central Branch',
      description
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-neutral-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <h3 className="text-base font-bold text-white">
            {property ? `Edit Master Property (${property.masterReference})` : 'Create Master Property Record'}
          </h3>
          <button type="button" onClick={onClose} className="text-neutral-400 hover:text-white text-sm">✕</button>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <label className="text-neutral-300 font-semibold block mb-1">Title:</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-300 font-semibold block mb-1">Price (ZAR):</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                required
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
              />
            </div>
            <div>
              <label className="text-neutral-300 font-semibold block mb-1">Property Type:</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
              >
                <option value="House">House</option>
                <option value="Apartment">Apartment</option>
                <option value="Townhouse">Townhouse</option>
                <option value="Vacant Land">Vacant Land</option>
                <option value="Commercial">Commercial</option>
                <option value="Farm">Farm</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-neutral-300 font-semibold block mb-1">Suburb:</label>
              <input
                type="text"
                value={suburb}
                onChange={(e) => setSuburb(e.target.value)}
                required
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
              />
            </div>
            <div>
              <label className="text-neutral-300 font-semibold block mb-1">City:</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div>
              <label className="text-neutral-300 font-semibold block mb-1">Beds:</label>
              <input
                type="number"
                value={bedrooms}
                onChange={(e) => setBedrooms(Number(e.target.value))}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
              />
            </div>
            <div>
              <label className="text-neutral-300 font-semibold block mb-1">Baths:</label>
              <input
                type="number"
                value={bathrooms}
                onChange={(e) => setBathrooms(Number(e.target.value))}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
              />
            </div>
            <div>
              <label className="text-neutral-300 font-semibold block mb-1">Floor:</label>
              <input
                type="text"
                value={floorSize}
                onChange={(e) => setFloorSize(e.target.value)}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
              />
            </div>
            <div>
              <label className="text-neutral-300 font-semibold block mb-1">Erf:</label>
              <input
                type="text"
                value={erfSize}
                onChange={(e) => setErfSize(e.target.value)}
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-neutral-300 font-semibold block mb-1">Assign Practitioner:</label>
            <select
              value={practitionerId}
              onChange={(e) => setPractitionerId(e.target.value)}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
            >
              {practitioners.map(p => (
                <option key={p.id} value={p.id}>
                  {p.fullName} ({p.branchName})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-neutral-300 font-semibold block mb-1">Description:</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full bg-neutral-800 border border-neutral-700 rounded-lg p-2 text-white"
            />
          </div>

          <div className="pt-3 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-neutral-800 text-neutral-300 rounded font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold rounded"
            >
              Save Record
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
