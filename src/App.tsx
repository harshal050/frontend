import React, { useState } from 'react';
import { Search, Settings, Trash2, GripVertical, Menu, X, Plus, ChevronUp } from 'lucide-react';

// Type definitions
interface ComponentSettings {
  [key: string]: string | number | boolean;
}

interface SearchBoxSettings extends ComponentSettings {
  placeholder: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: string;
}

interface FeaturedCollectionSettings extends ComponentSettings {
  title: string;
  itemCount: number;
  layout: 'horizontal' | 'grid';
  backgroundColor: string;
}

interface ShopCollectionSettings extends ComponentSettings {
  title: string;
  columns: number;
  showImages: boolean;
  backgroundColor: string;
}

type AllSettings = SearchBoxSettings | FeaturedCollectionSettings | ShopCollectionSettings;

interface BaseComponent {
  id: string;
  name: string;
  type: 'search' | 'featured' | 'shop';
  icon: React.ReactNode;
  defaultSettings: AllSettings;
}

interface DroppedComponent extends Omit<BaseComponent, 'defaultSettings'> {
  settings: AllSettings;
}

const WebsiteBuilder: React.FC = () => {
  const [components, setComponents] = useState<DroppedComponent[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<DroppedComponent | null>(null);
  const [draggedItem, setDraggedItem] = useState<BaseComponent | null>(null);
  const [showComponentsSheet, setShowComponentsSheet] = useState(false);
  const [showSettingsSheet, setShowSettingsSheet] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Available components to drag
  const availableComponents: BaseComponent[] = [
    {
      id: 'search-box',
      name: 'Search Box',
      type: 'search',
      icon: <Search className="w-6 h-6" />,
      defaultSettings: {
        placeholder: 'Search products...',
        backgroundColor: '#f3f4f6',
        textColor: '#1f2937',
        borderRadius: '8px'
      } as SearchBoxSettings
    },
    {
      id: 'featured-collection',
      name: 'Featured Collection',
      type: 'featured',
      icon: <div className="w-6 h-6 bg-blue-500 rounded" />,
      defaultSettings: {
        title: 'Featured Collection',
        itemCount: 4,
        layout: 'horizontal',
        backgroundColor: '#ffffff'
      } as FeaturedCollectionSettings
    },
    {
      id: 'shop-collection',
      name: 'Shop By Collection',
      type: 'shop',
      icon: <div className="w-6 h-6 bg-purple-500 rounded" />,
      defaultSettings: {
        title: 'Shop By Collection',
        columns: 2,
        showImages: true,
        backgroundColor: '#ffffff'
      } as ShopCollectionSettings
    }
  ];

  // Handle drag start from sidebar
  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, component: BaseComponent): void => {
    setDraggedItem(component);
    e.dataTransfer.effectAllowed = 'copy';
  };

  // Handle drop on canvas
  const handleDrop = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    if (draggedItem) {
      const newComponent: DroppedComponent = {
        ...draggedItem,
        id: `${draggedItem.type}-${Date.now()}`,
        settings: { ...draggedItem.defaultSettings }
      };
      setComponents([...components, newComponent]);
      setDraggedItem(null);
      setShowComponentsSheet(false);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>): void => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  // Add component (for mobile tap)
  const addComponent = (component: BaseComponent): void => {
    const newComponent: DroppedComponent = {
      ...component,
      id: `${component.type}-${Date.now()}`,
      settings: { ...component.defaultSettings }
    };
    setComponents([...components, newComponent]);
    setShowComponentsSheet(false);
  };

  // Delete component
  const deleteComponent = (id: string): void => {
    setComponents(components.filter(c => c.id !== id));
    if (selectedComponent?.id === id) {
      setSelectedComponent(null);
      setShowSettingsSheet(false);
    }
  };

  // Update component settings
  const updateSettings = (id: string, newSettings: Partial<AllSettings>): void => {
    setComponents(components.map(c => 
      c.id === id ? { ...c, settings: { ...c.settings, ...newSettings } } : c
    ));
    
    if (selectedComponent?.id === id) {
      setSelectedComponent({ ...selectedComponent, settings: { ...selectedComponent.settings, ...newSettings } });
    }
  };

  // Select component (mobile friendly)
  const selectComponent = (component: DroppedComponent): void => {
    setSelectedComponent(component);
    setShowSettingsSheet(true);
  };

  // Render component on canvas
  const renderComponent = (component: DroppedComponent): React.ReactNode => {
    const { type, settings } = component;

    switch (type) {
      case 'search': {
        const searchSettings = settings as SearchBoxSettings;
        return (
          <div 
            className="p-3 md:p-4 rounded-lg"
            style={{ backgroundColor: searchSettings.backgroundColor }}
          >
            <div 
              className="flex items-center gap-2 px-3 md:px-4 py-2 md:py-3 bg-white rounded-lg border border-gray-200"
              style={{ borderRadius: searchSettings.borderRadius }}
            >
              <Search className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />
              <input
                type="text"
                placeholder={searchSettings.placeholder}
                className="flex-1 outline-none text-sm md:text-base"
                style={{ color: searchSettings.textColor }}
                readOnly
              />
            </div>
          </div>
        );
      }

      case 'featured': {
        const featuredSettings = settings as FeaturedCollectionSettings;
        return (
          <div 
            className="p-3 md:p-4 rounded-lg"
            style={{ backgroundColor: featuredSettings.backgroundColor }}
          >
            <div className="flex justify-between items-center mb-3 md:mb-4">
              <h2 className="text-base md:text-xl font-semibold">{featuredSettings.title}</h2>
              <button className="text-blue-500 text-xs md:text-sm">View All</button>
            </div>
            <div className={`grid ${featuredSettings.layout === 'horizontal' ? 'grid-cols-4' : 'grid-cols-2'} gap-2 md:gap-3`}>
              {[...Array(featuredSettings.itemCount)].map((_, i) => (
                <div key={i} className="aspect-square bg-gray-200 rounded-full" />
              ))}
            </div>
          </div>
        );
      }

      case 'shop': {
        const shopSettings = settings as ShopCollectionSettings;
        return (
          <div 
            className="p-3 md:p-4 rounded-lg"
            style={{ backgroundColor: shopSettings.backgroundColor }}
          >
            <div className="flex justify-between items-center mb-3 md:mb-4">
              <h2 className="text-base md:text-xl font-semibold">{shopSettings.title}</h2>
              <button className="text-blue-500 text-xs md:text-sm">View All</button>
            </div>
            <div className={`grid grid-cols-${shopSettings.columns} gap-3 md:gap-4`}>
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-gray-100 rounded-lg p-4 md:p-6 aspect-square flex items-center justify-center">
                  {shopSettings.showImages && (
                    <div className="w-12 h-12 md:w-16 md:h-16 bg-gray-300 rounded" />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  // Render settings panel
  const renderSettingsPanel = (): React.ReactNode => {
    if (!selectedComponent) {
      return (
        <div className="text-center py-12 text-gray-400">
          <Settings className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">Select a component to edit its settings</p>
        </div>
      );
    }

    const commonHeader = (
      <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 mb-4">
        <p className="text-sm font-medium text-blue-800">{selectedComponent.name}</p>
      </div>
    );

    switch (selectedComponent.type) {
      case 'search': {
        const searchSettings = selectedComponent.settings as SearchBoxSettings;
        return (
          <div className="space-y-4">
            {commonHeader}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Placeholder Text
              </label>
              <input
                type="text"
                value={searchSettings.placeholder}
                onChange={(e) => updateSettings(selectedComponent.id, { placeholder: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Background Color
              </label>
              <input
                type="color"
                value={searchSettings.backgroundColor}
                onChange={(e) => updateSettings(selectedComponent.id, { backgroundColor: e.target.value })}
                className="w-full h-10 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Text Color
              </label>
              <input
                type="color"
                value={searchSettings.textColor}
                onChange={(e) => updateSettings(selectedComponent.id, { textColor: e.target.value })}
                className="w-full h-10 rounded-lg cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Border Radius: {parseInt(searchSettings.borderRadius)}px
              </label>
              <input
                type="range"
                min="0"
                max="20"
                value={parseInt(searchSettings.borderRadius)}
                onChange={(e) => updateSettings(selectedComponent.id, { borderRadius: `${e.target.value}px` })}
                className="w-full"
              />
            </div>
          </div>
        );
      }

      case 'featured': {
        const featuredSettings = selectedComponent.settings as FeaturedCollectionSettings;
        return (
          <div className="space-y-4">
            {commonHeader}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={featuredSettings.title}
                onChange={(e) => updateSettings(selectedComponent.id, { title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Items
              </label>
              <input
                type="number"
                min="2"
                max="8"
                value={featuredSettings.itemCount}
                onChange={(e) => updateSettings(selectedComponent.id, { itemCount: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Layout
              </label>
              <select
                value={featuredSettings.layout}
                onChange={(e) => updateSettings(selectedComponent.id, { layout: e.target.value as 'horizontal' | 'grid' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="horizontal">Horizontal</option>
                <option value="grid">Grid</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Background Color
              </label>
              <input
                type="color"
                value={featuredSettings.backgroundColor}
                onChange={(e) => updateSettings(selectedComponent.id, { backgroundColor: e.target.value })}
                className="w-full h-10 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        );
      }

      case 'shop': {
        const shopSettings = selectedComponent.settings as ShopCollectionSettings;
        return (
          <div className="space-y-4">
            {commonHeader}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title
              </label>
              <input
                type="text"
                value={shopSettings.title}
                onChange={(e) => updateSettings(selectedComponent.id, { title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Columns
              </label>
              <select
                value={shopSettings.columns}
                onChange={(e) => updateSettings(selectedComponent.id, { columns: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="2">2 Columns</option>
                <option value="3">3 Columns</option>
                <option value="4">4 Columns</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Background Color
              </label>
              <input
                type="color"
                value={shopSettings.backgroundColor}
                onChange={(e) => updateSettings(selectedComponent.id, { backgroundColor: e.target.value })}
                className="w-full h-10 rounded-lg cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="showImages"
                checked={shopSettings.showImages}
                onChange={(e) => updateSettings(selectedComponent.id, { showImages: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label htmlFor="showImages" className="text-sm font-medium text-gray-700">
                Show Images
              </label>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-gray-200 p-4 flex items-center justify-between sticky top-0 z-30">
        <h1 className="text-lg font-bold text-gray-800">Website Builder</h1>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Left Sidebar - Desktop */}
      <div className="hidden md:block w-64 bg-white border-r border-gray-200 p-4 overflow-auto">
        <h2 className="text-lg font-semibold mb-4 text-gray-800">Components</h2>
        <div className="space-y-2">
          {availableComponents.map((component) => (
            <div
              key={component.id}
              draggable
              onDragStart={(e) => handleDragStart(e, component)}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-move hover:bg-gray-100 hover:border-blue-400 transition-all"
            >
              <div className="text-gray-600">{component.icon}</div>
              <span className="text-sm font-medium text-gray-700">{component.name}</span>
              <GripVertical className="w-4 h-4 ml-auto text-gray-400" />
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-xs text-blue-800 font-medium mb-2">💡 How to use:</p>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Drag components to canvas</li>
            <li>• Click to select & edit</li>
            <li>• Customize in right panel</li>
          </ul>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div 
            className="bg-white w-64 h-full p-4 overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold mb-4 text-gray-800">Components</h2>
            <div className="space-y-2">
              {availableComponents.map((component) => (
                <div
                  key={component.id}
                  onClick={() => {
                    addComponent(component);
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 hover:border-blue-400 transition-all"
                >
                  <div className="text-gray-600">{component.icon}</div>
                  <span className="text-sm font-medium text-gray-700">{component.name}</span>
                  <Plus className="w-4 h-4 ml-auto text-gray-400" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Center Canvas */}
      <div className="flex-1 overflow-auto p-4 md:p-8 pb-24 md:pb-8">
        <div className="max-w-4xl mx-auto">
          <div className="hidden md:block bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
            <h1 className="text-2xl font-bold text-gray-800">Website Builder</h1>
            <p className="text-gray-600 text-sm">Drag and drop components to build your page</p>
          </div>

          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="min-h-[400px] md:min-h-[600px] bg-white rounded-lg shadow-sm border-2 border-dashed border-gray-300 p-4 md:p-6"
          >
            {components.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <div className="text-4xl md:text-6xl mb-4">🎨</div>
                  <p className="text-base md:text-lg font-medium">
                    <span className="hidden md:inline">Drop components here to start building</span>
                    <span className="md:hidden">Tap + to add components</span>
                  </p>
                  <p className="text-xs md:text-sm mt-2">
                    <span className="hidden md:inline">Drag from the left sidebar</span>
                    <span className="md:hidden">Use the menu button above</span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3 md:space-y-4">
                {components.map((component) => (
                  <div
                    key={component.id}
                    onClick={() => selectComponent(component)}
                    className={`relative group cursor-pointer rounded-lg transition-all ${
                      selectedComponent?.id === component.id
                        ? 'ring-2 ring-blue-500 shadow-lg'
                        : 'hover:ring-2 hover:ring-gray-300'
                    }`}
                  >
                    {renderComponent(component)}
                    
                    {/* Component Actions */}
                    <div className="absolute top-2 right-2 flex gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          selectComponent(component);
                        }}
                        className="p-2 bg-white rounded-lg shadow-md hover:bg-blue-50 transition-colors"
                        aria-label="Edit settings"
                      >
                        <Settings className="w-4 h-4 text-blue-600" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteComponent(component.id);
                        }}
                        className="p-2 bg-white rounded-lg shadow-md hover:bg-red-50 transition-colors"
                        aria-label="Delete component"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Sidebar - Desktop */}
      <div className="hidden md:block w-80 bg-white border-l border-gray-200 p-4 overflow-auto">
        <h2 className="text-lg font-semibold mb-4 text-gray-800">Settings</h2>
        {renderSettingsPanel()}
      </div>

      {/* Mobile FAB */}
      <button
        onClick={() => setShowComponentsSheet(true)}
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center z-20 hover:bg-blue-700 active:scale-95 transition-all"
        aria-label="Add component"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Mobile Components Bottom Sheet */}
      {showComponentsSheet && (
        <>
          <div 
            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setShowComponentsSheet(false)}
          />
          <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 max-h-[70vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-800">Add Component</h3>
              <button
                onClick={() => setShowComponentsSheet(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2">
              {availableComponents.map((component) => (
                <div
                  key={component.id}
                  onClick={() => addComponent(component)}
                  className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200 active:bg-gray-100 active:border-blue-400 transition-all"
                >
                  <div className="text-gray-600">{component.icon}</div>
                  <span className="text-sm font-medium text-gray-700">{component.name}</span>
                  <Plus className="w-5 h-5 ml-auto text-blue-600" />
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Mobile Settings Bottom Sheet */}
      {showSettingsSheet && selectedComponent && (
        <>
          <div 
            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setShowSettingsSheet(false)}
          />
          <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 max-h-[80vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-800">Settings</h3>
                <button
                  onClick={() => setShowSettingsSheet(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4">
              {renderSettingsPanel()}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WebsiteBuilder;