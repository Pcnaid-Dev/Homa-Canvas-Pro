/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/


import { GoogleGenAI, GenerateContentResponse, Modality, Type } from "@google/genai";
import { ProductAsset, StoredImage, ShoppingListItem, PlacedProduct, UserContext, Suggestion } from '../types';

// Helper function to convert a File object to a Gemini API Part
const fileToPart = async (file: File): Promise<{ inlineData: { mimeType: string; data: string; } }> => {
    const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
    
    const arr = dataUrl.split(',');
    if (arr.length < 2) throw new Error("Invalid data URL");
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch || !mimeMatch[1]) throw new Error("Could not parse MIME type from data URL");
    
    const mimeType = mimeMatch[1];
    const data = arr[1];
    return { inlineData: { mimeType, data } };
};

const imageToPart = (image: StoredImage): { inlineData: { mimeType: string; data: string; } } => {
    const arr = image.url.split(',');
    if (arr.length < 2) throw new Error("Invalid data URL");
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch || !mimeMatch[1]) throw new Error("Could not parse MIME type from data URL");

    const mimeType = mimeMatch[1];
    const data = arr[1];
    return { inlineData: { mimeType, data } };
};

export const generateProductFromPrompt = async (prompt: string, category: string): Promise<{imageUrl: string, name: string}> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  const generationPrompt = `Generate a photo-realistic image of a single product based on the following description: "${prompt}".
The product should be centered and isolated on a completely transparent background.
The output MUST be a PNG image with a transparent alpha channel. Do not include any shadows or reflections.`;
  
  const namingPrompt = `Based on the prompt "${prompt}", suggest a short, descriptive name for the product (3-5 words). Respond with only the name.`;

  const [imageResponse, nameResponse] = await Promise.all([
      ai.models.generateImages({
          model: 'imagen-4.0-generate-001',
          prompt: generationPrompt,
          config: {
              numberOfImages: 1,
              outputMimeType: 'image/png', // Enforce PNG for transparency
              aspectRatio: '1:1',
          },
      }),
      ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: namingPrompt
      })
  ]);

  const base64ImageBytes = imageResponse.generatedImages?.[0]?.image?.imageBytes;
  if (base64ImageBytes) {
      const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
      const name = nameResponse.text.trim() || `Generated ${category}`;
      return { imageUrl, name };
  }

  throw new Error("The AI model did not return an image for the product generation.");
};

export const removeBackground = async (productImage: File): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  const imagePart = await fileToPart(productImage);
  
  const prompt = "You are an expert at image editing. Identify the primary product in this image and remove its background to be fully transparent. The output must be a PNG with an alpha channel. Do not crop or alter the product itself. The product should be perfectly preserved with clean edges.";

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: { parts: [ {text: prompt}, imagePart ]},
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  const imagePartFromResponse = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
  if (imagePartFromResponse?.inlineData) {
    const { mimeType, data } = imagePartFromResponse.inlineData;
    return `data:${mimeType};base64,${data}`;
  }
  
  // Check for text part indicating failure
  const textPart = response.candidates?.[0]?.content?.parts?.find(part => part.text);
  if (textPart && textPart.text.toLowerCase().includes("unable to identify")) {
      throw new Error("The AI model did not return an image after background removal.");
  }

  throw new Error("The AI model did not return an image after background removal.");
}

export const removeBackgroundWithPoint = async (productImage: File, point: {x: number, y: number}): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  const imagePart = await fileToPart(productImage);
  
  const prompt = `You are an expert at image editing. The user has clicked on a point in the image to identify the product they want to extract. The approximate click location is ${point.x.toFixed(2)}% from the left and ${point.y.toFixed(2)}% from the top.
  
  Your task is to identify the object at this location, segment it perfectly, and remove the background to be fully transparent. The output must be a PNG with an alpha channel. Do not crop or alter the product itself. The product should be perfectly preserved with clean edges.`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image-preview',
    contents: { parts: [ {text: prompt}, imagePart ]},
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  const imagePartFromResponse = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
  if (imagePartFromResponse?.inlineData) {
    const { mimeType, data } = imagePartFromResponse.inlineData;
    return `data:${mimeType};base64,${data}`;
  }

  throw new Error("The AI model did not return an image even after providing a point.");
}

export const editProductAsset = async (productImage: StoredImage, editPrompt: string): Promise<string> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    
    const imagePart = imageToPart(productImage);
    
    const prompt = `You are an expert photo editor. The user wants to modify a product image that has a transparent background.
    **User's instruction:** "${editPrompt}"
    
    **Your task:** Apply the user's instruction to the image. The output must be a PNG image with the background kept transparent. Preserve the original proportions and ensure the edits look realistic. Do not add any text or explanation in your output, only the edited image.`;

    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: [ {text: prompt}, imagePart ]},
        config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    const imagePartFromResponse = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
    if (imagePartFromResponse?.inlineData) {
        const { mimeType, data } = imagePartFromResponse.inlineData;
        return `data:${mimeType};base64,${data}`;
    }

    throw new Error("The AI model did not return an edited image.");
}

export const categorizeProduct = async (productImage: File): Promise<{ category: string, name: string }> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
  
  const imagePart = await fileToPart(productImage);
  const categories = ["Bed", "Side Table", "Lamp", "Rug", "Art", "Decor", "Chair", "Sofa", "Table", "Plant", "Other"];
  
  const prompt = `Analyze the product in the image.
  1. Assign it to the single most appropriate category from this list: ${categories.join(", ")}.
  2. Suggest a short, descriptive name for the product (e.g., "Gray Fabric Sofa", "Modern Oak Side Table").
  
  Respond in JSON format with two keys: "category" and "name".`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [{ text: prompt }, imagePart] },
    config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                category: { type: Type.STRING },
                name: { type: Type.STRING }
            }
        }
    }
  });

  try {
      const result = JSON.parse(response.text);
      const category = categories.find(c => c.toLowerCase() === result.category?.toLowerCase()) || "Other";
      const name = result.name || "Untitled Product";
      return { category, name };
  } catch (e) {
      console.error("Failed to parse categorization response:", e);
      return { category: "Other", name: "Untitled Product" };
  }
}

export const getSuggestions = async (sceneImage: StoredImage, userContext: UserContext, placedProducts: PlacedProduct[]): Promise<Suggestion[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

    const imagePart = imageToPart(sceneImage);
    const prompt = `
You are an expert interior designer AI. Analyze the provided room image and the list of products already placed in it.
The user's name is ${userContext.name || 'User'}, and their stated design goal is "${userContext.goals || 'to improve the space'}".
The following items are already in the scene: ${placedProducts.length > 0 ? JSON.stringify(placedProducts) : 'None'}.

Your task is to provide 3-5 creative and actionable suggestions to enhance the room, keeping the user's goals in mind and complementing the existing items. Avoid suggesting items that are too similar to what's already there.

For each suggestion, you must determine:
1.  A short, inspiring phrase for the user (e.g., "Add a pop of color with a new rug").
2.  A detailed, specific prompt for an AI image generator to create the suggested item (e.g., "A modern wool area rug with a geometric pattern in teal and gold").
3.  The most logical category for the item from this list: ["Bed", "Side Table", "Lamp", "Rug", "Art", "Decor", "Chair", "Sofa", "Table", "Plant", "Other"].
4.  The optimal placement coordinates (xPercent, yPercent) for the item's center in the scene. Analyze the image to find a realistic and aesthetically pleasing location.
5.  A realistic initial scale for the object. This is critical. Analyze the scene's perspective and depth. An object placed further back in the room MUST be smaller.

Respond with a JSON array, where each object follows the specified schema.
`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [{ text: prompt }, imagePart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            suggestion: { type: Type.STRING },
                            prompt: { type: Type.STRING },
                            category: { type: Type.STRING },
                            placement: {
                                type: Type.OBJECT,
                                properties: {
                                    xPercent: { type: Type.NUMBER },
                                    yPercent: { type: Type.NUMBER },
                                    scale: { type: Type.NUMBER },
                                    rotation: { type: Type.NUMBER, default: 0 },
                                }
                            }
                        }
                    },
                },
            },
        });
        
        const jsonText = response.text.trim();
        const suggestions = JSON.parse(jsonText);
        // Basic validation
        if (Array.isArray(suggestions) && suggestions.every(s => s.suggestion && s.prompt && s.placement)) {
            return suggestions.slice(0, 5);
        }
        return [];

    } catch (error) {
        console.error("Failed to get or parse suggestions:", error);
        return [];
    }
};

// FIX: Updated to comply with Gemini API guidelines for Google Search grounding.
// Removed `responseMimeType` and `responseSchema` and added robust JSON parsing.
export const generateShoppingList = async (
    initialScene: StoredImage,
    finalScene: StoredImage,
    addedProducts: ProductAsset[]
): Promise<ShoppingListItem[]> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    
    const productManifest = addedProducts.map(p => ({ name: p.name, category: p.category }));

    const prompt = `
Analyze the provided 'before' and 'after' images of a room redesign, along with a list of products that were added.
Your task is to act as a shopping assistant and find real, purchasable items that closely match the products added in the 'after' image.
Use Google Search to find these products.

**Product Manifest:**
${JSON.stringify(productManifest, null, 2)}

For each product in the manifest, find the best match you can and provide the requested information. The final output must be a JSON array of objects, with keys "name", "category", "vendor", "productUrl", "price", "currency", and "matchConfidence".
`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { text: prompt },
                imageToPart(initialScene),
                imageToPart(finalScene)
            ]
        },
        config: {
            tools: [{ googleSearch: {} }],
        },
    });

    try {
        const jsonText = response.text.trim();
        const shoppingList = JSON.parse(jsonText) as ShoppingListItem[];
        
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (groundingChunks && shoppingList.length > 0) {
            shoppingList.forEach((item, index) => {
                if (groundingChunks[index]?.web) {
                    item.sources = [{
                        uri: groundingChunks[index].web.uri,
                        title: groundingChunks[index].web.title || groundingChunks[index].web.uri,
                    }];
                }
            });
        }

        return shoppingList;
    } catch (e) {
        console.error("Failed to parse shopping list JSON from model response:", e, "\nResponse text:", response.text);
        return [];
    }
};

export const getPlacementForProduct = async (
    scene: StoredImage,
    product: ProductAsset,
    clickHint: { xPercent: number; yPercent: number; }
): Promise<PlacedProduct['placement']> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

    const scenePart = imageToPart(scene);
    const productPart = imageToPart(product.preview);

    const prompt = `
You are an expert in computer vision and interior design. Your task is to determine the optimal placement, scale, and rotation for a product within a scene to make it look photo-realistic.

**Analysis:**
1.  **Analyze the Scene Image:** Identify the room's perspective, including vanishing points, the floor line, and the apparent camera angle.
2.  **Analyze the Product Image:** Understand the object's dimensions and typical use. The product is a "${product.name}".
3.  **Analyze the User's Intent:** The user clicked at approximately ${clickHint.xPercent.toFixed(1)}% from the left and ${clickHint.yPercent.toFixed(1)}% from the top. This is a strong hint for the desired location.

**Task:**
Based on your analysis, calculate the final placement properties.
-   **xPercent, yPercent:** Refine the user's click coordinates to place the product's center realistically. For example, an object on the floor should have its base on the floor, not its center. Adjust the final coordinates accordingly.
-   **scale:** This is the most critical value. Determine a realistic scale for the product so it fits the scene's perspective at the chosen location. Objects further away must be smaller. The provided product image is a cutout, so its initial size is arbitrary. You must infer the correct scale. A standard object size can be assumed (e.g., a sofa is ~2m wide).
-   **rotation:** Determine a natural rotation. Most objects will have 0 rotation, but an object placed against a wall at an angle should be rotated to match that wall.

Respond ONLY with a JSON object that matches the specified schema.
`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [{ text: prompt }, scenePart, productPart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    xPercent: { type: Type.NUMBER },
                    yPercent: { type: Type.NUMBER },
                    scale: { type: Type.NUMBER },
                    rotation: { type: Type.NUMBER },
                },
                required: ["xPercent", "yPercent", "scale", "rotation"]
            }
        }
    });

    try {
        const placement = JSON.parse(response.text);
        if (placement && typeof placement.xPercent === 'number' && typeof placement.scale === 'number') {
            return placement;
        }
        throw new Error("Invalid placement data received from AI.");
    } catch (e) {
        console.error("Failed to parse placement response:", e);
        // Fallback to a simple placement if AI fails
        return { ...clickHint, scale: 0.5, rotation: 0 }; // Default to a smaller scale
    }
};