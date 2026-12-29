# 🎬 Vibzo

ছোট ভিডিও শেয়ার করার ওয়েব অ্যাপ।

**লাইভ:** https://marjanoogojd-ship-it.github.io/vibzo/

## ✨ যা যা আছে
- Google অথবা Email/Password লগইন
- ভিডিও পোস্ট, লাইক, কমেন্ট, সেভ, শেয়ার
- ফলো, প্রোফাইল, ইনবক্স আর মেসেজ
- ভেরিফাই টিক আর রিপোর্ট
- ফোনে ইনস্টল করা যায়

## 📁 ফাইল
| ফাইল | কাজ |
|---|---|
| `index.html`, `style.css`, `script.js` | অ্যাপ |
| `config.js` | Firebase config |
| `sw.js`, `manifest.json`, `icon.png` | ফোনে ইনস্টল |
| `google.png`, `badge.png` | ছবি |
| `firestore.rules` | Firestore রুলস |

## ১. Firebase (নতুন প্রজেক্ট)
1. console.firebase.google.com → Add project
2. Web app (`</>`) যোগ করে config কপি করুন, `config.js`-এ বসান
3. Authentication → Sign-in method → Google আর Email/Password দুটোই Enable
4. Firestore Database → Create database (production mode)
5. Rules ট্যাবে `firestore.rules`-এর সব লেখা পেস্ট করে Publish

## ২. GitHub
1. নতুন public repository খুলুন
2. এই ফোল্ডারের সব ফাইল আপলোড করুন
3. Settings → Pages → Deploy from a branch → main → Save

## ৩. শেষ ধাপ
Firebase → Authentication → Settings → Authorized domains → `ইউজারনেম.github.io` যোগ করুন

## ফোনে ইনস্টল
Chrome-এ লিংক খুলে ⋮ → Add to Home screen

## ভেরিফাই টিক
Authentication → Users থেকে UID কপি → Firestore-এ `badges` কালেকশন → ডকুমেন্ট আইডি = UID → ফিল্ড `on` (boolean) = true

## সমস্যা হলে
- `auth/unauthorized-domain`: ৩ নম্বর ধাপ বাকি
- `auth/api-key-not-valid`: `config.js` ঠিক নেই
- `permission-denied`: Rules পেস্ট বা Publish হয়নি
- লগইন উইন্ডো না খুললে: Messenger-এর ভেতরের ব্রাউজারে না, Chrome-এ খুলুন

## সীমা
ফ্রি প্ল্যানে অল্প কয়েকজনের জন্য চলবে। ভিডিও সর্বোচ্চ ১৫ MB। রিপোর্ট করা ভিডিও `reports` কালেকশনে দেখে মুছতে হবে।
