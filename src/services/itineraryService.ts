import { collection, addDoc, doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import type { Itinerary } from '../types';

const COLLECTION_NAME = 'itineraries';

export const itineraryService = {
    /**
     * Save a new itinerary to Firestore
     */
    async saveItinerary(itinerary: Itinerary): Promise<string> {
        try {
            const docRef = await addDoc(collection(db, COLLECTION_NAME), {
                ...itinerary,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
            return docRef.id;
        } catch (error) {
            console.error('Error saving itinerary:', error);
            throw new Error('Failed to save itinerary');
        }
    },

    /**
     * Load an itinerary by ID
     */
    async loadItinerary(id: string): Promise<Itinerary | null> {
        try {
            const docRef = doc(db, COLLECTION_NAME, id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return {
                    id: docSnap.id,
                    ...docSnap.data(),
                } as Itinerary;
            }
            return null;
        } catch (error) {
            console.error('Error loading itinerary:', error);
            throw new Error('Failed to load itinerary');
        }
    },

    /**
     * Update an existing itinerary
     */
    async updateItinerary(id: string, itinerary: Partial<Itinerary>): Promise<void> {
        try {
            const docRef = doc(db, COLLECTION_NAME, id);
            await updateDoc(docRef, {
                ...itinerary,
                updatedAt: serverTimestamp(),
            });
        } catch (error) {
            console.error('Error updating itinerary:', error);
            throw new Error('Failed to update itinerary');
        }
    },
};
