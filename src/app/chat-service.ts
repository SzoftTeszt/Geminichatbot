import { inject, Injectable, signal } from '@angular/core';
import { getAuth, signInAnonymously, Unsubscribe } from '@angular/fire/auth';
import { addDoc, collection, Firestore, limit, onSnapshot, orderBy, query, serverTimestamp, where } from '@angular/fire/firestore';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
    private fs = inject(Firestore)

    private collectionPath ="generate"
    private uid: string | null = null;
    private unsub: Unsubscribe|null = null;

    readonly ready = signal(false)
    readonly messages = signal<any[]>([])

    async init(){
      const auth = getAuth();
      if (!auth.currentUser)
        await signInAnonymously(auth);
      this.uid = auth.currentUser!.uid;
      this.attachListener();
      this.ready.set(true)
    }

    private attachListener(){
        const col = collection(this.fs, this.collectionPath)

        const q = query(col, 
          where('uid', '==', this.uid),
          orderBy('createdTime', 'asc'),
          limit(50)
        )

        this.unsub = onSnapshot(q, (qs)=>{
            const out: any[] = []
            qs.forEach((doc)=>{
                const d = doc.data() as any

                const prompt = String(d?.prompt ?? '').trim()
                const response = String(d?.response ?? '').trim()

                const ct =
                typeof d?.createTime?.toMillis === 'function' ?
                d.createTime.toMillis():Date.now()

                if (prompt){
                  out.push({role:'user', text:prompt, cretedAt:ct})
                }
                if (response){
                  out.push({role:'assistant', text:response, cretedAt:ct+1})
                }
            })
            this.messages.set(out)
        })
    }

    async send(text:string){
        const col = collection(this.fs, this.collectionPath)

        await addDoc(col,
          {
            uid: this.uid,
            prompt: text,
            createdTime: serverTimestamp()
          }
        )
    }

    destroy(){
      this.unsub?.()
      this.unsub=null
    }

}
