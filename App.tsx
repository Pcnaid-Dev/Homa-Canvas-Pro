/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

// FIX: Corrected React import statement. The original was malformed,
// causing all React hooks and types to be unrecognized.
import React, { CSSProperties, JSXElementConstructor, ReactElement, ReactNode, ReactPortal, SetStateAction, useState, useCallback, useRef, useEffect } from 'react';
import { Project, ProductAsset, StoredImage, PlacedProduct, ShoppingListItem, HistoryLogEntry, UserContext, Suggestion } from './types';
import TopBar from './components/Header';
import SidePanel from './components/ProductSelector';
import SceneUploader from './components/ImageUploader';
import Spinner from './components/Spinner';
import SuggestionBar from './components/SuggestionBar';
import EditAssetModal from './components/EditAssetModal';
import Chat from './components/Chat';
import ShoppingList from './components/ShoppingList';
import LoadProjectModal from './components/LoadProjectModal';
import PlacementGhost from './components/PlacementGhost';
import GenerateProductModal from './components/GenerateProductModal';
import Footer from './components/Footer';
import TutorialOverlay from './components/TutorialOverlay';
import ProductSelectorModal from './components/ProductSelectorModal';
import PropertiesModal from './components/PropertiesModal';
import HistoryModal from './components/HistoryModal';
import { removeBackground, categorizeProduct, getSuggestions, editProductAsset, generateShoppingList, generateProductFromPrompt, removeBackgroundWithPoint, getPlacementForProduct } from './services/geminiService';


const simpleUUID = () => "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
});

// Helper to get image dimensions and data URL from a File
const processImageFile = (file: File): Promise<StoredImage> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            if (!event.target?.result) return reject(new Error("Failed to read file."));
            const img = new Image();
            img.src = event.target.result as string;
            img.onload = () => {
                resolve({
                    id: simpleUUID(),
                    url: img.src,
                    width: img.naturalWidth,
                    height: img.naturalHeight,
                });
            };
            img.onerror = reject;
        };
        reader.onerror = reject;
    });
};

// Helper to create a user-friendly log message based on state changes
const createLogEntry = (oldState: Project | null, newState: Project, historyId: string): HistoryLogEntry | null => {
    if (!oldState) {
        return { id: simpleUUID(), message: "Project Created", timestamp: new Date().toISOString(), projectId: historyId };
    }

    if (oldState.products.length < newState.products.length) {
        const newProduct = newState.products[newState.products.length - 1];
        return { id: simpleUUID(), message: `Added Product: ${newProduct.name}`, timestamp: new Date().toISOString(), projectId: historyId };
    }
    
    if (oldState.placedProducts.length < newState.placedProducts.length) {
        const newPlacement = newState.placedProducts[newState.placedProducts.length - 1];
        const product = newState.products.find(p => p.id === newPlacement.productId);
        return { id: simpleUUID(), message: `Placed: ${product?.name || 'Item'}`, timestamp: new Date().toISOString(), projectId: historyId };
    }

    // A more complex diff could be implemented here to detect moves, edits, etc.
    // For now, we'll use a generic message for other changes.
    if (JSON.stringify(oldState.placedProducts) !== JSON.stringify(newState.placedProducts)) {
        return { id: simpleUUID(), message: "Product Moved/Resized", timestamp: new Date().toISOString(), projectId: historyId };
    }
    
    if (oldState.name !== newState.name) {
         return { id: simpleUUID(), message: "Project Renamed", timestamp: new Date().toISOString(), projectId: historyId };
    }

    return null; // No significant change detected to log
};


const App: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [project, setProject] = useState<Project | null>(null);
    const [history, setHistory] = useState<Project[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    
    const [activeProductId, setActiveProductId] = useState<string | null>(null);
    const [editingProduct, setEditingProduct] = useState<ProductAsset | null>(null);
    const [activeTab, setActiveTab] = useState<'scene' | 'shopping-list'>('scene');
    const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([]);
    const [isLoadProjectModalOpen, setIsLoadProjectModalOpen] = useState(false);
    const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
    
    const [preCommitProduct, setPreCommitProduct] = useState<PlacedProduct | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    
    const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
    const [showTutorial, setShowTutorial] = useState(false);

    const [productForSelection, setProductForSelection] = useState<{file: File, image: StoredImage} | null>(null);
    
    // State for new hover interactions
    const [hoveredInstanceId, setHoveredInstanceId] = useState<string | null>(null);
    const [showPropertiesButtonId, setShowPropertiesButtonId] = useState<string | null>(null);
    const [editingPropertiesInstanceId, setEditingPropertiesInstanceId] = useState<string | null>(null);
    const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const propertiesButtonTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    
    // State for new history modal
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    
    useEffect(() => {
        try {
            const savedProjects = localStorage.getItem('homeCanvasProProjects');
            if (savedProjects) {
                const parsedProjects: Project[] = JSON.parse(savedProjects);
                parsedProjects.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
                setProjects(parsedProjects);
                if (parsedProjects.length > 0) {
                    loadProjectIntoState(parsedProjects[0]);
                }
            }
        } catch (e) {
            console.error("Failed to load projects from local storage:", e);
        }
    }, []);
    
    const loadProjectIntoState = (projectToLoad: Project) => {
        setProject(projectToLoad);
        const projectHistory = [projectToLoad]; 
        setHistory(projectHistory);
        setHistoryIndex(projectHistory.length - 1);
        setActiveProductId(null);
        setPreCommitProduct(null);
        setEditingProduct(null);
        setActiveTab('scene');
        setIsLeftSidebarOpen(false); // Start closed

        const hasSeenTutorial = localStorage.getItem('hasSeenTutorial');
        if (!hasSeenTutorial) {
            setShowTutorial(true);
        }
    };
    
    const dismissTutorial = () => {
        setShowTutorial(false);
        localStorage.setItem('hasSeenTutorial', 'true');
    }

    const commitChange = useCallback((newProjectState: Project, fromHistory: boolean = false) => {
        const historyId = simpleUUID();
        const logEntry = createLogEntry(project, newProjectState, historyId);
        
        const updatedProject = { 
            ...newProjectState, 
            updatedAt: new Date().toISOString(),
            historyLog: logEntry ? [...(newProjectState.historyLog || []), logEntry] : (newProjectState.historyLog || [])
        };
        
        setProject(updatedProject);
        
        if (!fromHistory) {
            const newHistory = history.slice(0, historyIndex + 1);
            newHistory.push(updatedProject);
            setHistory(newHistory);
            setHistoryIndex(newHistory.length - 1);
        }
        
        setProjects(prevProjects => {
            const projectIndex = prevProjects.findIndex(p => p.id === updatedProject.id);
            let updatedProjects;
            if (projectIndex > -1) {
                updatedProjects = [...prevProjects];
                updatedProjects[projectIndex] = updatedProject;
            } else {
                updatedProjects = [updatedProject, ...prevProjects];
            }
            updatedProjects.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

            try {
                localStorage.setItem('homeCanvasProProjects', JSON.stringify(updatedProjects));
            } catch (e) {
                console.error("Failed to save projects to local storage:", e);
                setError("Could not save project. Your browser storage might be full.");
            }
            return updatedProjects;
        });
    }, [project, history, historyIndex]);

    const handleUndo = useCallback(() => {
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            setProject(history[newIndex]);
        }
    }, [history, historyIndex]);

    const handleRedo = useCallback(() => {
        if (historyIndex < history.length - 1) {
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            setProject(history[newIndex]);
        }
    }, [history, historyIndex]);

    const handleRevertToState = (projectState: Project) => {
        if (window.confirm("Are you sure you want to revert to this state? You will lose all subsequent changes.")) {
            commitChange(projectState);
            setIsHistoryModalOpen(false);
        }
    };

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
            const isCtrl = isMac ? e.metaKey : e.ctrlKey;

            if (isCtrl && e.key.toLowerCase() === 'z') {
                e.preventDefault();
                if (e.shiftKey) {
                    handleRedo();
                } else {
                    handleUndo();
                }
            }
             if (isCtrl && e.key.toLowerCase() === 's') {
                e.preventDefault();
                if (project) commitChange(project);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleUndo, handleRedo, project, commitChange]);
    
    const handleSelectProduct = (id: string | null) => {
        setActiveProductId(id);
        if (id) {
            setPreCommitProduct(null);
            setIsLeftSidebarOpen(false); // Auto-close sidebar
        }
    };

    const handleStartEditProduct = (productId: string) => {
        const productToEdit = project?.products.find(p => p.id === productId);
        if (productToEdit) setEditingProduct(productToEdit);
    };
    
    const handleNewProject = () => {
        if (window.confirm("Are you sure you want to start a new project? Any unsaved changes will be lost.")) {
            setProject(null);
            setHistory([]);
            setHistoryIndex(-1);
        }
    };
    
    const handleSaveProject = () => {
        if (!project) return;
        commitChange(project);
    };
    
    const handleSaveAsProject = () => {
        if (!project) return;
        const newName = window.prompt("Enter a new name for the project:", `${project.name} Copy`);
        if (newName) {
            const newProject: Project = { ...project, id: simpleUUID(), name: newName };
            commitChange(newProject);
            loadProjectIntoState(newProject);
        }
    };

    const handleExportProject = () => {
        if (!project) return;
        const jsonString = JSON.stringify(project, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${project.name.replace(/\s/g, '_')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
    
    const handleLoadProject = (projectId: string) => {
        const projectToLoad = projects.find(p => p.id === projectId);
        if (projectToLoad) {
            loadProjectIntoState(projectToLoad);
            setIsLoadProjectModalOpen(false);
        }
    };

    const handleUpdatePlacement = useCallback((instanceId: string, updates: Partial<PlacedProduct['placement']>) => {
        if (!project) return;
        const updatedPlacedProducts = project.placedProducts.map(p => {
            if (p.instanceId === instanceId) {
                return { ...p, placement: { ...p.placement, ...updates } };
            }
            return p;
        });
        // Use setProject directly for real-time feedback without creating history entries for every micro-adjustment
        setProject({ ...project, placedProducts: updatedPlacedProducts });
    }, [project]);
    
    // This function is now called on mouse up after a drag or transform
    const handleCommitPlacementUpdate = useCallback(() => {
        if (!project) return;
        commitChange(project);
    }, [project, commitChange]);

    const handleStartProductDrag = useCallback((instanceId: string, e: React.MouseEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const canvasContainer = e.currentTarget.closest('.canvas-container');
        if (!canvasContainer) return;
    
        const rect = canvasContainer.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
    
        const productToMove = project?.placedProducts.find(p => p.instanceId === instanceId);
        if (!productToMove) return;
    
        const startPlacement = { ...productToMove.placement };
    
        const handleMouseMove = (moveEvent: MouseEvent) => {
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;
    
            const dxPercent = (dx / rect.width) * 100;
            const dyPercent = (dy / rect.height) * 100;
    
            handleUpdatePlacement(instanceId, {
                xPercent: startPlacement.xPercent + dxPercent,
                yPercent: startPlacement.yPercent + dyPercent,
            });
        };
    
        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            handleCommitPlacementUpdate();
        };
    
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }, [project, handleUpdatePlacement, handleCommitPlacementUpdate]);


    const handleSaveEditedProduct = useCallback(async (productId: string, prompt: string, imageToEdit: StoredImage) => {
        if (!project) return;
        
        setIsLoading(true);
        setLoadingMessage('Applying AI edits...');
        setError(null);
        try {
            const newImageUrl = await editProductAsset(imageToEdit, prompt);
            const newImage = await new Promise<StoredImage>((res, rej) => {
                const img = new Image();
                img.src = newImageUrl;
                img.onload = () => res({ id: simpleUUID(), url: newImageUrl, width: img.naturalWidth, height: img.naturalHeight });
                img.onerror = rej;
            });
            const updatedProducts = project.products.map(p => 
                p.id === productId ? { ...p, preview: newImage, versions: [...p.versions, newImage] } : p
            );
            commitChange({ ...project, products: updatedProducts });
            
            // After successful save, update the editingProduct state to reflect the new version
            const newlyEditedProduct = updatedProducts.find(p => p.id === productId);
            if(newlyEditedProduct) setEditingProduct(newlyEditedProduct);

        } catch (e) {
            setError(`Failed to edit product: ${e instanceof Error ? e.message : 'Unknown error'}`);
            // Don't close modal on error
        } finally {
            setIsLoading(false);
        }
    }, [project, commitChange]);

    const handleGenerateShoppingList = useCallback(async () => {
        if (!project || project.placedProducts.length === 0) {
            setShoppingList([]);
            return;
        }
        setIsLoading(true);
        setLoadingMessage('Generating your shopping list...');
        setError(null);
        try {
            const addedProducts = project.placedProducts
                .map(p => project.products.find(asset => asset.id === p.productId))
                .filter((p): p is ProductAsset => !!p);
            // In the new architecture, there is no final composed scene. We send the initial scene.
            const list = await generateShoppingList(project.initialScene, project.initialScene, addedProducts);
            setShoppingList(list);
        } catch(e) {
            setError(`Failed to generate shopping list: ${e instanceof Error ? e.message : 'Unknown error'}`);
        } finally {
            setIsLoading(false);
        }
    }, [project]);

    useEffect(() => {
        if (activeTab === 'shopping-list') {
            handleGenerateShoppingList();
        }
    }, [activeTab, handleGenerateShoppingList]);

    const handleSceneUpload = useCallback(async (file: File) => {
        setIsLoading(true);
        setLoadingMessage('Processing scene...');
        setError(null);
        setSuggestions([]);
        try {
            const sceneImage = await processImageFile(file);
            const now = new Date().toISOString();
            const newProject: Project = {
                id: simpleUUID(),
                name: "My New Design",
                createdAt: now,
                updatedAt: now,
                initialScene: sceneImage,
                products: [],
                placedProducts: [],
                collections: {},
                historyLog: [],
                userContext: {}
            };
            setProjects(prev => [newProject, ...prev]);
            loadProjectIntoState(newProject);
        } catch (e) {
            setError('Could not process scene image.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const addProductToProject = useCallback((newProduct: ProductAsset) => {
        if (!project) return;
        const updatedProject = {
            ...project,
            products: [...project.products, newProduct],
        };
        commitChange(updatedProject);
        return updatedProject;
    }, [project, commitChange]);
    
    const completeAddProduct = useCallback(async (transparentUrl: string, originalImage: StoredImage, file: File) => {
        setLoadingMessage('Categorizing product...');
        const previewImage = await new Promise<StoredImage>((res, rej) => {
            const img = new Image();
            img.src = transparentUrl;
            img.onload = () => res({ id: simpleUUID(), url: transparentUrl, width: img.naturalWidth, height: img.naturalHeight });
            img.onerror = rej;
        });
        const { category, name } = await categorizeProduct(file);
        const newProduct: ProductAsset = {
            id: simpleUUID(),
            kind: 'uploaded',
            name: name || file.name.replace(/\.[^/.]+$/, ""),
            category,
            preview: previewImage,
            versions: [originalImage, previewImage],
        };
        addProductToProject(newProduct);
    }, [addProductToProject]);
    
    const handleAddProduct = useCallback(async (file: File) => {
        setIsLoading(true);
        setError(null);
        setLoadingMessage('Adding Product...');
        try {
            const originalImage = await processImageFile(file);
            const transparentUrl = await removeBackground(file);
            await completeAddProduct(transparentUrl, originalImage, file);
        } catch (e) {
             if (e instanceof Error && e.message.includes("did not return an image")) {
                const originalImage = await processImageFile(file);
                setProductForSelection({ file, image: originalImage });
            } else {
                setError(`Failed to add product: ${e instanceof Error ? e.message : 'Unknown error'}`);
            }
        } finally {
            setIsLoading(false);
        }
    }, [completeAddProduct]);

    const handleSelectPointForBackgroundRemoval = useCallback(async (point: { x: number, y: number }) => {
        if (!productForSelection) return;
        const { file, image } = productForSelection;
        
        setProductForSelection(null);
        setIsLoading(true);
        setError(null);
        setLoadingMessage('Extracting product...');
        try {
            const transparentUrl = await removeBackgroundWithPoint(file, point);
            await completeAddProduct(transparentUrl, image, file);
        } catch (e) {
            setError(`Failed to add product: ${e instanceof Error ? e.message : 'Unknown error'}`);
        } finally {
            setIsLoading(false);
        }
    }, [productForSelection, completeAddProduct]);

    const handleGenerateProduct = useCallback(async (prompt: string, category: string) => {
        if (!project) return;
        setIsLoading(true);
        setError(null);
        try {
            setLoadingMessage('Generating product with AI...');
            const { imageUrl, name } = await generateProductFromPrompt(prompt, category);
            const previewImage = await new Promise<StoredImage>((res, rej) => {
                const img = new Image();
                img.src = imageUrl;
                img.onload = () => res({ id: simpleUUID(), url: imageUrl, width: img.naturalWidth, height: img.naturalHeight });
                img.onerror = rej;
            });
            const newProduct: ProductAsset = {
                id: simpleUUID(),
                kind: 'generated',
                name: name,
                category: category,
                preview: previewImage,
                versions: [previewImage],
                meta: { prompt }
            };
            addProductToProject(newProduct);
        } catch (e) {
            setError(`Failed to generate product: ${e instanceof Error ? e.message : 'Unknown error'}`);
        } finally {
            setIsLoading(false);
            setIsGenerateModalOpen(false);
        }
    }, [project, addProductToProject]);
    
    const handleInitiatePlacement = async (position: { xPercent: number; yPercent: number; }) => {
        if (!project || !activeProductId) return;
        const productToPlace = project.products.find(p => p.id === activeProductId);
        if (!productToPlace) return;

        setIsLoading(true);
        setLoadingMessage('Determining optimal placement...');
        setError(null);
        try {
            const placement = await getPlacementForProduct(project.initialScene, productToPlace, position);
            const newPreCommit: PlacedProduct = {
                instanceId: simpleUUID(),
                productId: activeProductId,
                placement,
            };
            setPreCommitProduct(newPreCommit);
            setActiveProductId(null);
        } catch (e) {
            setError(`Failed to determine placement: ${e instanceof Error ? e.message : 'Unknown error'}. Placing manually.`);
            // Fallback to manual placement if AI fails
            const fallbackPlacement: PlacedProduct = {
                instanceId: simpleUUID(),
                productId: activeProductId,
                placement: { ...position, scale: 1, rotation: 0 },
            };
            setPreCommitProduct(fallbackPlacement);
            setActiveProductId(null);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleCancelPlacement = () => setPreCommitProduct(null);

    const handleConfirmPlacement = useCallback(async (placementData?: PlacedProduct) => {
        const productToCommit = placementData || preCommitProduct;
        if (!project || !productToCommit) return;
        
        // This is the major change: just add the product to the placedProducts array.
        const updatedProject = { ...project, placedProducts: [...project.placedProducts, productToCommit] };
        commitChange(updatedProject);
        
        setPreCommitProduct(null);
        setSuggestions([]);
        
        // Asynchronously get suggestions
        (async () => {
            try {
                setLoadingMessage('Generating design ideas...');
                setIsLoading(true);
                const newSuggestions = await getSuggestions(project.initialScene, project.userContext, updatedProject.placedProducts);
                setSuggestions(newSuggestions);
            } catch (e) {
                 console.error("Failed to get suggestions:", e);
            } finally {
                setIsLoading(false);
            }
        })();

    }, [project, preCommitProduct, commitChange]);

    const handleSuggestionClick = useCallback(async (suggestion: Suggestion) => {
        if (!project) return;
        
        setIsLoading(true);
        setError(null);
        
        try {
            // 1. Generate the product asset
            setLoadingMessage(`AI is creating: ${suggestion.prompt}...`);
            const { imageUrl, name } = await generateProductFromPrompt(suggestion.prompt, suggestion.category);
            const previewImage = await new Promise<StoredImage>((res, rej) => {
                const img = new Image();
                img.src = imageUrl;
                img.onload = () => res({ id: simpleUUID(), url: imageUrl, width: img.naturalWidth, height: img.naturalHeight });
                img.onerror = rej;
            });
             const newProduct: ProductAsset = {
                id: simpleUUID(),
                kind: 'generated',
                name: name,
                category: suggestion.category,
                preview: previewImage,
                versions: [previewImage],
                meta: { prompt: suggestion.prompt }
            };

            // 2. Add product to inventory but don't commit yet
            const projectWithNewProduct = { ...project, products: [...project.products, newProduct] };
            
            // 3. Create the PlacedProduct data for auto-placement
            const newPlacement: PlacedProduct = {
                instanceId: simpleUUID(),
                productId: newProduct.id,
                placement: suggestion.placement
            };

            // 4. Directly add the new product and its placement to the state and commit
            const finalProject = { ...projectWithNewProduct, placedProducts: [...projectWithNewProduct.placedProducts, newPlacement] };
            commitChange(finalProject);

        } catch (e) {
             setError(`Failed to add suggestion: ${e instanceof Error ? e.message : 'Unknown error'}`);
        } finally {
            setIsLoading(false);
        }
    }, [project, commitChange]);


    const handleDuplicateProduct = (productId: string) => {
        if (!project) return;
        const productToDuplicate = project.products.find(p => p.id === productId);
        if (!productToDuplicate) return;
        const newProduct = { ...productToDuplicate, id: simpleUUID(), name: `${productToDuplicate.name} (Copy)` };
        addProductToProject(newProduct);
    };

    const handleDeleteProduct = (productId: string) => {
        if (!project || !window.confirm("Are you sure you want to delete this product? It will be removed from all collections and the scene.")) return;
        const newProducts = project.products.filter(p => p.id !== productId);
        const newCollections = { ...project.collections };
        Object.keys(newCollections).forEach(key => {
            newCollections[key] = newCollections[key].filter(id => id !== productId);
        });
        const newPlacedProducts = project.placedProducts.filter(p => p.productId !== productId);
        commitChange({ ...project, products: newProducts, collections: newCollections, placedProducts: newPlacedProducts });
    };

    const handleUpdateProductName = (productId: string, newName: string) => {
        if (!project) return;
        const newProducts = project.products.map(p => p.id === productId ? { ...p, name: newName } : p);
        commitChange({ ...project, products: newProducts });
    };
    
    const handleCreateCollection = useCallback((name: string) => {
        if (!project || !name.trim() || project.collections[name.trim()]) return;
        const newCollections = { ...project.collections, [name.trim()]: [] };
        commitChange({ ...project, collections: newCollections });
    }, [project, commitChange]);

    const handleAddProductToCollection = useCallback((productId: string, collectionName: string) => {
        if (!project) return;
        // Create collection if it doesn't exist
        const newCollections = { ...project.collections };
        if (!newCollections[collectionName]) {
            newCollections[collectionName] = [];
        }

        if (newCollections[collectionName].includes(productId)) return; // Already in collection

        newCollections[collectionName] = [...newCollections[collectionName], productId];
        commitChange({ ...project, collections: newCollections });
    }, [project, commitChange]);

    const handleUpdateUserContext = useCallback((context: Partial<UserContext>) => {
        if (!project) return;
        const newContext = { ...project.userContext, ...context };
        commitChange({ ...project, userContext: newContext });
    }, [project, commitChange]);

    // Handlers for hover interactions
    const handleProductMouseEnter = (instanceId: string) => {
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        if (propertiesButtonTimeoutRef.current) clearTimeout(propertiesButtonTimeoutRef.current);

        hoverTimeoutRef.current = setTimeout(() => {
            setHoveredInstanceId(instanceId);
            propertiesButtonTimeoutRef.current = setTimeout(() => {
                setShowPropertiesButtonId(instanceId);
            }, 1000); // 1s delay for button after outline
        }, 1000); // 1s delay for outline
    };

    const handleProductMouseLeave = () => {
        if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
        if (propertiesButtonTimeoutRef.current) clearTimeout(propertiesButtonTimeoutRef.current);
        setHoveredInstanceId(null);
        setShowPropertiesButtonId(null);
    };

    const canvasRef = useRef<HTMLDivElement>(null);
    const activeProductForPlacement = project?.products.find(p => p.id === activeProductId) ?? null;

    if (!project) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 p-4">
                <div className="text-center mb-8">
                   <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-zinc-800">Home Canvas Pro</h1>
                   <p className="mt-4 text-lg text-zinc-600 max-w-2xl mx-auto">
                       Start by uploading a photo of your room. Your projects will be saved to your browser.
                   </p>
                </div>
                <div className="w-full max-w-2xl">
                    {isLoading ? <div className="text-center"><Spinner /> <p className="mt-4">{loadingMessage}</p></div>
                     : <SceneUploader id="scene-uploader" onFileSelect={handleSceneUpload} imageUrl={null} />}
                </div>
                 {error && <p className="mt-4 text-red-600">{error}</p>}
                 {projects.length > 0 && (
                     <button onClick={() => setIsLoadProjectModalOpen(true)} className="mt-8 px-6 py-2 bg-[#003da5] text-white rounded-lg font-semibold text-sm hover:bg-opacity-90 transition-all">
                        Load Existing Project
                     </button>
                 )}
                  {isLoadProjectModalOpen && (
                    <LoadProjectModal projects={projects} onLoadProject={handleLoadProject} onClose={() => setIsLoadProjectModalOpen(false)} />
                 )}
            </div>
        );
    }
    
    const editingPropertiesProduct = project.placedProducts.find(p => p.instanceId === editingPropertiesInstanceId);
    
    return (
        <div className="h-screen w-screen flex flex-col bg-zinc-100">
            <TopBar 
                project={project} 
                onUpdateProjectName={(name) => commitChange({...project, name})} 
                onUndo={handleUndo} onRedo={handleRedo} canUndo={historyIndex > 0} canRedo={historyIndex < history.length - 1}
                activeTab={activeTab} onTabChange={setActiveTab}
                onSave={handleSaveProject} onSaveAs={handleSaveAsProject} onLoad={() => setIsLoadProjectModalOpen(true)}
                onNewProject={handleNewProject}
                onExport={handleExportProject}
                isLeftSidebarOpen={isLeftSidebarOpen}
                onShowHistory={() => setIsHistoryModalOpen(true)}
            />
            {showTutorial && <TutorialOverlay onDismiss={dismissTutorial} />}
            <div className="flex-grow flex flex-row overflow-hidden">
                <SidePanel
                    isOpen={isLeftSidebarOpen}
                    onToggle={() => setIsLeftSidebarOpen(prev => !prev)}
                    products={project.products} 
                    collections={project.collections}
                    onAddProduct={handleAddProduct}
                    activeProductId={activeProductId} 
                    onSelectProduct={handleSelectProduct}
                    onEditProduct={handleStartEditProduct}
                    onCreateCollection={handleCreateCollection}
                    onAddProductToCollection={handleAddProductToCollection}
                    onGenerateProduct={() => setIsGenerateModalOpen(true)}
                    onDuplicateProduct={handleDuplicateProduct}
                    onDeleteProduct={handleDeleteProduct}
                    onUpdateProductName={handleUpdateProductName}
                />
                
                <main className="flex-grow flex flex-col items-center justify-center p-4 md:p-8 bg-zinc-800/90 overflow-hidden relative">
                    {isLoading && !editingProduct && !productForSelection && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center">
                            <Spinner/>
                            <p className="mt-4 text-white text-lg font-semibold">{loadingMessage}</p>
                        </div>
                    )}
                    {activeTab === 'scene' && (
                        <>
                           <div className="w-full h-full flex items-center justify-center overflow-hidden">
                                <div
                                    ref={canvasRef}
                                    className="relative shadow-2xl rounded-lg canvas-container"
                                    style={{
                                        aspectRatio: `${project.initialScene.width} / ${project.initialScene.height}`,
                                        width: '100%',
                                        backgroundImage: `url(${project.initialScene.url})`,
                                        backgroundSize: 'contain',
                                        backgroundPosition: 'center',
                                        backgroundRepeat: 'no-repeat',
                                    }}
                                >
                                    {project.placedProducts.map(p => {
                                        const asset = project.products.find(prod => prod.id === p.productId);
                                        if (!asset) return null;
                                        
                                        const outlineClass = hoveredInstanceId === p.instanceId ? 'product-outline' : '';

                                        return (
                                            <div
                                                key={p.instanceId}
                                                onMouseEnter={() => handleProductMouseEnter(p.instanceId)}
                                                onMouseLeave={handleProductMouseLeave}
                                                onMouseDown={(e) => handleStartProductDrag(p.instanceId, e as React.MouseEvent<HTMLDivElement>)}
                                                className={`absolute cursor-move ${outlineClass}`}
                                                style={{
                                                    left: `${p.placement.xPercent}%`,
                                                    top: `${p.placement.yPercent}%`,
                                                    width: `${150 * p.placement.scale}px`,
                                                    transform: `translate(-50%, -50%) rotate(${p.placement.rotation}deg)`,
                                                }}
                                            >
                                                <img
                                                    src={asset.preview.url}
                                                    alt={asset.name}
                                                    className="w-full h-full object-contain pointer-events-none"
                                                    style={{ aspectRatio: `${asset.preview.width}/${asset.preview.height}` }}
                                                />
                                                {showPropertiesButtonId === p.instanceId && (
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); setEditingPropertiesInstanceId(p.instanceId); }}
                                                        className="absolute -top-3 -right-3 bg-white text-zinc-800 text-xs font-bold px-2 py-1 rounded-full shadow-lg hover:bg-[#003da5] hover:text-white transition-all"
                                                    >
                                                        Properties
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                    <PlacementGhost product={activeProductForPlacement} position={null} />
                                </div>
                            </div>
                            <SuggestionBar suggestions={suggestions} onSuggestionClick={handleSuggestionClick} />
                        </>
                    )}
                    {activeTab === 'shopping-list' && <ShoppingList items={shoppingList} isLoading={isLoading} />}
                </main>
            </div>
             <Chat 
                currentScene={project.initialScene}
                placedProductsManifest={project.placedProducts.map(p => {
                    const asset = project.products.find(a => a.id === p.productId);
                    return { name: asset?.name, category: asset?.category };
                })}
                userContext={project.userContext}
                onUpdateUserContext={handleUpdateUserContext}
                onActionClick={(prompt) => handleSuggestionClick({ suggestion: prompt, prompt: prompt, category: "Decor", placement: { xPercent: 50, yPercent: 50, scale: 1, rotation: 0 }})}
             />
             <Footer />
             {editingProduct && (
                <EditAssetModal
                    product={editingProduct} onClose={() => setEditingProduct(null)}
                    onSave={handleSaveEditedProduct} isLoading={isLoading} loadingMessage={loadingMessage}
                />
             )}
             {editingPropertiesInstanceId && editingPropertiesProduct && (
                 <PropertiesModal
                    product={project.products.find(p => p.id === editingPropertiesProduct.productId)!}
                    placement={editingPropertiesProduct.placement}
                    onClose={() => setEditingPropertiesInstanceId(null)}
                    onUpdate={(updates) => handleUpdatePlacement(editingPropertiesInstanceId, updates)}
                    onCommit={handleCommitPlacementUpdate}
                />
             )}
             {isHistoryModalOpen && (
                <HistoryModal
                    historyLog={project.historyLog || []}
                    onClose={() => setIsHistoryModalOpen(false)}
                    onRevert={(state) => handleRevertToState(state)}
                    historyStates={history}
                />
             )}
             {isGenerateModalOpen && (
                <GenerateProductModal
                    onClose={() => setIsGenerateModalOpen(false)}
                    onGenerate={handleGenerateProduct}
                    isLoading={isLoading}
                />
             )}
             {isLoadProjectModalOpen && (
                <LoadProjectModal
                    projects={projects}
                    onLoadProject={handleLoadProject}
                    onClose={() => setIsLoadProjectModalOpen(false)}
                />
             )}
              {productForSelection && (
                <ProductSelectorModal
                    image={productForSelection.image}
                    onSelectPoint={handleSelectPointForBackgroundRemoval}
                    onClose={() => setProductForSelection(null)}
                />
             )}
             {error && (
                <div className="fixed bottom-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg z-50 animate-fade-in" role="alert">
                    <div className="flex">
                      <div>
                        <p className="font-bold">An Error Occurred</p>
                        <p className="text-sm">{error}</p>
                      </div>
                       <button onClick={() => setError(null)} className="ml-4 text-red-700 font-bold text-xl">&times;</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;