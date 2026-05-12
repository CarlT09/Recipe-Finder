// firebase/savedRecipesService.js
import { db } from './firebase';
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  serverTimestamp,
  query,
  orderBy
} from 'firebase/firestore';

/**
 * Carrega IDs das receitas guardadas (ordenadas por data)
 */
export async function loadSavedRecipes(userId) {
  if (!userId) return [];

  try {
    const savedRef = collection(db, 'users', userId, 'savedRecipes');
    const q = query(savedRef, orderBy('savedAt', 'desc'));
    const snapshot = await getDocs(q);

    const ids = snapshot.docs.map((doc) => doc.data().recipeId);
    console.log(`✅ Carregados ${ids.length} favoritos do Firestore`);
    return ids;
  } catch (error) {
    console.error('❌ Erro ao carregar favoritos:', error);
    return [];
  }
}

/**
 * Adiciona receita aos favoritos
 */
export async function saveRecipeToFirestore(userId, recipeId) {
  if (!userId) return;

  try {
    const docRef = doc(db, 'users', userId, 'savedRecipes', recipeId);
    await setDoc(docRef, {
      recipeId,
      savedAt: serverTimestamp()
    });
    console.log(`💾 Receita ${recipeId} guardada no Firestore`);
  } catch (error) {
    console.error('❌ Erro ao guardar receita:', error);
  }
}

/**
 * Remove receita dos favoritos
 */
export async function removeRecipeFromFirestore(userId, recipeId) {
  if (!userId) return;

  try {
    const docRef = doc(db, 'users', userId, 'savedRecipes', recipeId);
    await deleteDoc(docRef);
    console.log(`🗑️ Receita ${recipeId} removida do Firestore`);
  } catch (error) {
    console.error('❌ Erro ao remover receita:', error);
  }
}
