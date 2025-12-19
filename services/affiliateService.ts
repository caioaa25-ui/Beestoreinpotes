
import { db } from '../firebase';
import { 
  collection, 
  query, 
  where, 
  getDocs, 
  updateDoc, 
  doc, 
  increment, 
  addDoc, 
  serverTimestamp,
  getDoc
} from 'firebase/firestore';

const AFFILIATE_REF_KEY = 'affiliate_ref';

export const trackAffiliateClick = async (refCode: string) => {
  if (!refCode) return;
  
  // Store in session to use at checkout
  sessionStorage.setItem(AFFILIATE_REF_KEY, refCode);

  try {
    const q = query(collection(db, 'affiliates'), where('codigoReferencia', '==', refCode));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const affiliateDoc = snapshot.docs[0];
      await updateDoc(doc(db, 'affiliates', affiliateDoc.id), {
        totalCliques: increment(1)
      });
    }
  } catch (error) {
    console.error("Error tracking affiliate click:", error);
  }
};

export const getStoredAffiliateCode = () => {
  return sessionStorage.getItem(AFFILIATE_REF_KEY);
};

export const processOrderCommissions = async (orderId: string, totalValue: number, refCode: string) => {
  try {
    const q = query(collection(db, 'affiliates'), where('codigoReferencia', '==', refCode));
    const snapshot = await getDocs(q);
    
    if (!snapshot.empty) {
      const affiliateData = snapshot.docs[0].data();
      const affiliateId = snapshot.docs[0].id; // This is the user UID
      
      const commissionAmount = (totalValue * affiliateData.percentualComissao) / 100;

      // Register commission
      await addDoc(collection(db, 'commissions'), {
        orderId,
        afiliadoId: affiliateId,
        valor: commissionAmount,
        status: 'pendente',
        criadoEm: serverTimestamp()
      });

      // Update affiliate stats
      await updateDoc(doc(db, 'affiliates', affiliateId), {
        saldo: increment(commissionAmount),
        totalVendas: increment(1)
      });

      return affiliateId;
    }
  } catch (error) {
    console.error("Error processing commissions:", error);
  }
  return null;
};
