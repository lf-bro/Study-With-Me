import React, { useState } from 'react';
import { X, Plus, Trash2, BookOpen, Tag, Palette } from 'lucide-react';
import { sound } from '../utils/sound';

const PRESET_ICONS = ['💻', '🧬', '📚', '📐', '🌸', '⚡', '☕', '🎮', '🎨', '🔬', '🪐', '📝', '💡', '🧩', '🎯', '🌿'];

const PRESET_CATEGORIES = [
  'Tech & Code',
  'Science',
  'Mathematics',
  'Languages',
  'Humanities',
  'Medicine',
  'Exam Prep',
  'General',
];

const PRESET_COLORS = [
  { id: 'sky', label: 'Sky Blue', bg: 'bg-sky-100' },
  { id: 'emerald', label: 'Mint Green', bg: 'bg-emerald-100' },
  { id: 'pink', label: 'Pastel Pink', bg: 'bg-pink-100' },
  { id: 'amber', label: 'Warm Amber', bg: 'bg-amber-100' },
  { id: 'violet', label: 'Soft Violet', bg: 'bg-purple-100' },
  { id: 'rose', label: 'Retro Rose', bg: 'bg-rose-100' },
];

export function SubjectModal({ isOpen, onClose, onSave, subjectToEdit = null }) {
  const [name, setName] = useState(subjectToEdit?.name || '');
  const [category, setCategory] = useState(subjectToEdit?.category || 'Tech & Code');
  const [customCategory, setCustomCategory] = useState('');
  const [icon, setIcon] = useState(subjectToEdit?.icon || '📚');
  const [color, setColor] = useState(subjectToEdit?.color || 'sky');
  const [description, setDescription] = useState(subjectToEdit?.description || '');
  const [sections, setSections] = useState(subjectToEdit?.sections || ['Module 1: Fundamentals']);
  const [newSectionInput, setNewSectionInput] = useState('');

  if (!isOpen) return null;

  const handleAddSection = () => {
    if (!newSectionInput.trim()) return;
    sound.playBlip();
    setSections([...sections, newSectionInput.trim()]);
    setNewSectionInput('');
  };

  const handleRemoveSection = (idx) => {
    sound.playBlip();
    setSections(sections.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    sound.playCheck();
    const finalCategory = category === 'Other' && customCategory.trim() ? customCategory.trim() : category;

    onSave({
      id: subjectToEdit?.id || `sub-${Date.now()}`,
      name: name.trim(),
      category: finalCategory,
      icon,
      color,
      description: description.trim(),
      sections: sections.length > 0 ? sections : ['General'],
      createdAt: subjectToEdit?.createdAt || new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="pixel-box bg-[#fffdfa] w-full max-w-xl max-h-[90vh] overflow-y-auto p-5 relative animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-stone-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl p-1 bg-amber-100 pixel-box-sm">{icon}</span>
            <div>
              <h3 className="font-pixel text-sm text-stone-900">
                {subjectToEdit ? 'Edit Subject' : 'Add New Subject'}
              </h3>
              <p className="text-xs text-stone-500 font-cute">
                Organize your study syllabus with modules and topics
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sound.playPop();
              onClose();
            }}
            className="pixel-btn bg-stone-100 hover:bg-stone-200 p-1.5"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Subject Name */}
          <div>
            <label className="block text-xs font-pixel text-stone-800 mb-1">
              Subject Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Cellular Biology, Computer Networks..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pixel-input px-3 py-2 text-sm bg-white"
            />
          </div>

          {/* Category & Color */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Category */}
            <div>
              <label className="block text-xs font-pixel text-stone-800 mb-1 flex items-center gap-1">
                <Tag size={12} /> Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full pixel-input px-3 py-2 text-xs bg-white"
              >
                {PRESET_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="Other">+ Custom Category...</option>
              </select>
              {category === 'Other' && (
                <input
                  type="text"
                  placeholder="Enter custom category"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full pixel-input px-3 py-1.5 text-xs bg-white mt-1.5"
                />
              )}
            </div>

            {/* Color Palette */}
            <div>
              <label className="block text-xs font-pixel text-stone-800 mb-1 flex items-center gap-1">
                <Palette size={12} /> Color Badge
              </label>
              <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                {PRESET_COLORS.map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => {
                      sound.playBlip();
                      setColor(c.id);
                    }}
                    className={`w-7 h-7 pixel-box-sm ${c.bg} flex items-center justify-center transition-all ${
                      color === c.id ? 'ring-2 ring-stone-900 scale-110' : 'opacity-80 hover:opacity-100'
                    }`}
                    title={c.label}
                  >
                    {color === c.id && <span className="text-[10px] font-bold">✓</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Icon Selector */}
          <div>
            <label className="block text-xs font-pixel text-stone-800 mb-1">
              Choose Cute Pixel Icon
            </label>
            <div className="flex flex-wrap gap-1.5 p-2 bg-stone-50 pixel-box-sm">
              {PRESET_ICONS.map((emoji) => (
                <button
                  type="button"
                  key={emoji}
                  onClick={() => {
                    sound.playBlip();
                    setIcon(emoji);
                  }}
                  className={`w-8 h-8 text-base flex items-center justify-center pixel-box-sm transition-transform ${
                    icon === emoji ? 'bg-amber-200 scale-115' : 'bg-white hover:bg-stone-100'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-pixel text-stone-800 mb-1">
              Description / Goal (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="What is the goal of this subject syllabus? (e.g., Target Exam in Dec, 80% syllabus mastery)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full pixel-input px-3 py-1.5 text-xs bg-white"
            />
          </div>

          {/* Sections / Modules Management */}
          <div className="bg-amber-50/60 p-3 pixel-box-sm space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-pixel text-stone-800 flex items-center gap-1">
                <BookOpen size={13} className="text-pink-600" />
                Syllabus Sections / Modules
              </label>
              <span className="text-[10px] text-stone-500 font-mono">
                {sections.length} Section{sections.length === 1 ? '' : 's'}
              </span>
            </div>

            {/* Existing Sections List */}
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-white px-2.5 py-1.5 pixel-box-sm text-xs font-medium"
                >
                  <span className="flex items-center gap-1.5">
                    <span className="font-pixel text-[10px] text-stone-400">#{idx + 1}</span>
                    <span>{sec}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSection(idx)}
                    className="text-stone-400 hover:text-red-500 p-0.5"
                    title="Remove section"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>

            {/* Add new section input */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                placeholder="e.g. Unit 2: Cell Respiration"
                value={newSectionInput}
                onChange={(e) => setNewSectionInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSection();
                  }
                }}
                className="flex-1 pixel-input px-2.5 py-1.5 text-xs bg-white"
              />
              <button
                type="button"
                onClick={handleAddSection}
                className="pixel-btn bg-pink-100 hover:bg-pink-200 text-pink-950 px-3 py-1.5 text-xs font-pixel flex items-center gap-1"
              >
                <Plus size={13} /> Add
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t-2 border-stone-800">
            <button
              type="button"
              onClick={() => {
                sound.playPop();
                onClose();
              }}
              className="pixel-btn bg-stone-100 hover:bg-stone-200 px-4 py-2 text-xs font-pixel text-stone-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pixel-btn bg-emerald-400 hover:bg-emerald-500 text-stone-900 px-5 py-2 text-xs font-pixel flex items-center gap-1.5"
            >
              <span>💾</span> Save Subject
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
