// "Bu ne demek?" metinleri. Basit: sade dil. Uzman: terimin tam adı ve tanımı.
export interface Terim { ad: { basit: string; uzman: string }; basit: string; uzman: string }

export const SOZLUK: Record<string, Terim> = {
  banka: { ad: { basit: 'Kasadaki para', uzman: 'Banka bakiyesi' },
    basit: 'Şu an hesabında duran sanal para. Eksiye düşerse hesabın "eksi hesap" olur ve faiz işler.',
    uzman: '102 Bankalar hesabının bakiyesi. Negatif olursa eksi hesap faizi (yıllık) günlük işletilir.' },
  ciro: { ad: { basit: 'Son 30 gün satış tutarı', uzman: 'Son 30 gün ciro' },
    basit: 'Son 30 günde müşterilerin ödediği toplam para. Bu senin kârın değil, giderler henüz düşülmedi.',
    uzman: 'Son 30 günlük brüt satış tutarı (KDV dahil/hariç gösterimi ayarlara bağlı). Maliyet, komisyon ve giderler düşülmeden önceki rakamdır.' },
  siparis: { ad: { basit: 'Son 30 gün sipariş', uzman: 'Son 30 gün sipariş adedi' },
    basit: 'Son 30 günde kaç kişi bir şey sipariş etti.',
    uzman: 'Son 30 günde oluşan sipariş sayısı. Sipariş başına birden fazla adet olabilir.' },
  puan: { ad: { basit: 'Mağaza puanı', uzman: 'Mağaza puanı (yorum ortalaması)' },
    basit: 'Müşterilerin sana verdiği ortalama yıldız. Yüksek puan daha çok müşteri getirir.',
    uzman: 'Yorum puanlarının ortalaması. Talep modelinde puan çarpanı olarak çekiciliğe girer.' },
  guven: { ad: { basit: 'Güven', uzman: 'Mağaza güven skoru' },
    basit: 'Müşterilerin sana ne kadar güvendiği. Zamanla, siparişle ve yorumla artar, kötü olaylarda düşer.',
    uzman: 'Alt sınırı ve üst sınırı olan güven skoru. Çekicilik hesabında çarpan olarak kullanılır.' },
  enerji: { ad: { basit: 'Enerjin', uzman: 'Oyuncu enerjisi' },
    basit: 'Sen de bir insansın. Enerjin düşükse iş yapmak zorlaşır. Uyku ve dinlenme enerjiyi geri getirir.',
    uzman: 'Günlük işlem kapasitesini etkileyen enerji değeri. Uyku borcu ve hastalıkla birlikte düşer.' },
};
