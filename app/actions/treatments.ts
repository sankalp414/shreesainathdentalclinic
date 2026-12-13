// app/actions/treatments.ts
"use server";

import { db } from "@/lib/db";
import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export interface TreatmentItemConfig {
  slug: string;
  title: string;
  titleHi: string;
  category: string;
  categoryHi: string;
  description: string;
  descriptionHi: string;
  duration: string;
  durationHi: string;
  price: string;
  priceHi: string;
  imageUrl?: string;
}

export interface ClinicPricingData {
  inClinicFee: number;
  videoConsultFee: number;
  treatments: TreatmentItemConfig[];
}

const DEFAULT_TREATMENTS: TreatmentItemConfig[] = [
  {
    slug: "root-canal-treatment",
    title: "Root Canal Treatment",
    titleHi: "रूट कैनाल उपचार (RCT)",
    category: "Advanced Restorative",
    categoryHi: "उन्नत रेस्टोरेटिव",
    description:
      "Pain-free micro-endodontics performed under high magnification to save infected or damaged teeth.",
    descriptionHi:
      "संक्रमित या क्षतिग्रस्त दांतों को बचाने के लिए हाई मैग्निफिकेशन के तहत किया जाने वाला दर्दरहित माइक्रो-एंडोडोंटिक्स।",
    duration: "45 Mins",
    durationHi: "45 मिनट",
    price: "₹3,500 onwards",
    priceHi: "₹3,500 से शुरू",
  },
  {
    slug: "dental-implants",
    title: "Dental Implants",
    titleHi: "डेंटल इम्प्लांट्स",
    category: "Prosthodontics",
    categoryHi: "प्रोस्थोडोंटिक्स",
    description:
      "Permanent titanium fixtures topped with natural porcelain crowns for missing teeth restoration.",
    descriptionHi:
      "टूटे या गायब दांतों को स्थायी रूप से बदलने के लिए प्राकृतिक पोर्सिलेन क्राउन के साथ मजबूत टाइटेनियम इम्प्लांट्स।",
    duration: "Multi-visit",
    durationHi: "मल्टी-विजिट",
    price: "₹18,000 onwards",
    priceHi: "₹18,000 से शुरू",
  },
  {
    slug: "clear-aligners-braces",
    title: "Clear Aligners & Braces",
    titleHi: "क्लियर एलाइनर्स और ब्रेसेस",
    category: "Orthodontics",
    categoryHi: "ऑर्थोडोंटिक्स",
    description:
      "Virtually invisible removable aligners and modern braces to straighten your smile discreetly.",
    descriptionHi:
      "आपकी मुस्कान को बिना किसी रुकावट के सीधा और सुंदर बनाने के लिए अदृश्य रिमूवेबल एलाइनर्स और आधुनिक ब्रेसेस।",
    duration: "Custom plan",
    durationHi: "कस्टम प्लान",
    price: "₹45,000 onwards",
    priceHi: "₹45,000 से शुरू",
  },
  {
    slug: "laser-teeth-whitening",
    title: "Laser Teeth Whitening",
    titleHi: "लेजर टीथ व्हाइटनिंग",
    category: "Aesthetic Dentistry",
    categoryHi: "एस्थेटिक डेंटिस्ट्री",
    description:
      "In-office advanced laser bleaching to remove deep stains and give you a brilliant white smile.",
    descriptionHi:
      "गहरे दाग-धब्बों को हटाने और आपको चमकदार सफेद मुस्कान देने के लिए आधुनिक इन-ऑफिस लेजर ब्लीचिंग।",
    duration: "45 Mins",
    durationHi: "45 मिनट",
    price: "₹5,000 onwards",
    priceHi: "₹5,000 से शुरू",
  },
  {
    slug: "dental-crowns-bridges",
    title: "Dental Crowns & Bridges",
    titleHi: "डेंटल क्राउन और ब्रिज",
    category: "Prosthodontics",
    categoryHi: "प्रोस्थोडोंटिक्स",
    description:
      "Custom-crafted zirconia and ceramic crowns designed to protect weak teeth and bridge gaps.",
    descriptionHi:
      "कमजोर दांतों की सुरक्षा और खाली जगह को भरने के लिए विशेष रूप से निर्मित ज़िरकोनिया और सिरेमिक क्राउन।",
    duration: "2 Visits",
    durationHi: "2 विजिट",
    price: "₹4,000 onwards",
    priceHi: "₹4,000 से शुरू",
  },
  {
    slug: "wisdom-tooth-extraction",
    title: "Wisdom Tooth Extraction",
    titleHi: "अक्ल दाढ़ निकालना",
    category: "Oral Surgery",
    categoryHi: "ओरल सर्जरी",
    description:
      "Atraumatic surgical removal of impacted or painful wisdom teeth under sterile, stress-free care.",
    descriptionHi:
      "स्वच्छ और तनाव-मुक्त देखभाल में फंसी हुई या दर्दनाक अक्ल दाढ़ को बिना कष्ट के सुरक्षित रूप से निकालना।",
    duration: "30 - 45 Mins",
    durationHi: "30 - 45 मिनट",
    price: "₹2,500 onwards",
    priceHi: "₹2,500 से शुरू",
  },
  {
    slug: "cosmetic-smile-makeover-veneers",
    title: "Cosmetic Smile Makeover & Veneers",
    titleHi: "कॉस्मेटिक स्माइल मेकओवर और वेनियर्स",
    category: "Aesthetic Dentistry",
    categoryHi: "एस्थेटिक डेंटिस्ट्री",
    description:
      "Custom porcelain veneers and smile reshaping tailored perfectly to your facial structure.",
    descriptionHi:
      "आपके चेहरे की बनावट के अनुसार विशेष रूप से तैयार किए गए कस्टम पोर्सिलेन वेनियर्स और स्माइल रीशेपिंग।",
    duration: "2-3 Visits",
    durationHi: "2-3 विजिट",
    price: "₹8,000 onwards",
    priceHi: "₹8,000 से शुरू",
  },
  {
    slug: "teeth-cleaning-scaling",
    title: "Teeth Cleaning & Scaling",
    titleHi: "दांतों की सफाई और स्केलिंग",
    category: "Preventive Care",
    categoryHi: "निवारक देखभाल",
    description:
      "Ultrasonic professional scaling and polishing to eliminate plaque, tartar, and gingivitis.",
    descriptionHi:
      "प्लाक, टार्टर और मसूड़ों की सूजन को दूर करने के लिए अल्ट्रासोनिक प्रोफेशनल स्केलिंग और पॉलिशिंग।",
    duration: "30 Mins",
    durationHi: "30 मिनट",
    price: "₹1,000 onwards",
    priceHi: "₹1,000 से शुरू",
  },
  {
    slug: "laser-gum-therapy",
    title: "Laser Gum Therapy",
    titleHi: "लेजर मसूड़ों की थेरेपी",
    category: "Periodontics",
    categoryHi: "पेरियोडोंटिक्स",
    description:
      "Painless soft-tissue laser treatment for gum contouring, pigmentation reduction, and periodontitis.",
    descriptionHi:
      "मसूड़ों को आकार देने, कालापन कम करने और पायरिया के इलाज के लिए दर्दरहित सॉफ्ट-टिश्यू लेजर उपचार।",
    duration: "30 Mins",
    durationHi: "30 मिनट",
    price: "₹3,000 onwards",
    priceHi: "₹3,000 से शुरू",
  },
  {
    slug: "composite-fillings",
    title: "Composite Fillings",
    titleHi: "कम्पोजिट फिलिंग्स",
    category: "Restorative",
    categoryHi: "रेस्टोरेटिव",
    description:
      "Tooth-colored aesthetic light-cure fillings for cavities, chipped teeth, and gap closures.",
    descriptionHi:
      "कैविटी, चटके हुए दांतों और दांतों के बीच के गैप को भरने के लिए दांतों के रंग की लाइट-क्योर फिलिंग्स।",
    duration: "30 Mins",
    durationHi: "30 मिनट",
    price: "₹1,200 onwards",
    priceHi: "₹1,200 से शुरू",
  },
  {
    slug: "pediatric-dentistry",
    title: "Pediatric Dentistry",
    titleHi: "बच्चों की दंत चिकित्सा",
    category: "Child Dental Care",
    categoryHi: "बाल दंत देखभाल",
    description:
      "Gentle, child-friendly preventive sealants, fluoride treatments, and painless fillings for kids.",
    descriptionHi:
      "बच्चों के लिए कोमल और अनुकूल प्रिवेंटिव सीलेंट, फ्लोराइड उपचार और दर्दरहित फिलिंग्स।",
    duration: "30 Mins",
    durationHi: "30 मिनट",
    price: "₹1,000 onwards",
    priceHi: "₹1,000 से शुरू",
  },
];

async function ensurePricingTable() {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS clinic_pricing_config (
      id SERIAL PRIMARY KEY,
      in_clinic_fee INTEGER NOT NULL DEFAULT 500,
      video_consult_fee INTEGER NOT NULL DEFAULT 700,
      treatments_json JSONB NOT NULL,
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);
}

export async function getClinicTreatmentsAndFees(): Promise<ClinicPricingData> {
  try {
    await ensurePricingTable();

    const rows: any = await db.execute(
      sql`SELECT in_clinic_fee, video_consult_fee, treatments_json FROM clinic_pricing_config ORDER BY id ASC LIMIT 1`
    );

    const record = rows?.rows?.[0] || rows?.[0];

    if (!record) {
      const defaultJson = JSON.stringify(DEFAULT_TREATMENTS);
      await db.execute(
        sql`INSERT INTO clinic_pricing_config (in_clinic_fee, video_consult_fee, treatments_json) VALUES (500, 700, ${defaultJson}::jsonb)`
      );
      return {
        inClinicFee: 500,
        videoConsultFee: 700,
        treatments: DEFAULT_TREATMENTS,
      };
    }

    const parsedTreatments =
      typeof record.treatments_json === "string"
        ? JSON.parse(record.treatments_json)
        : record.treatments_json;

    return {
      inClinicFee: Number(record.in_clinic_fee) || 500,
      videoConsultFee: Number(record.video_consult_fee) || 700,
      treatments:
        Array.isArray(parsedTreatments) && parsedTreatments.length > 0
          ? parsedTreatments
          : DEFAULT_TREATMENTS,
    };
  } catch (err) {
    console.error("Failed to load clinic pricing config:", err);
    return {
      inClinicFee: 500,
      videoConsultFee: 700,
      treatments: DEFAULT_TREATMENTS,
    };
  }
}

export async function updateConsultationFeesAction(data: {
  inClinicFee: number;
  videoConsultFee: number;
}) {
  try {
    const current = await getClinicTreatmentsAndFees();
    const cleanInClinic = Math.max(0, Number(data.inClinicFee) || 500);
    const cleanVideo = Math.max(0, Number(data.videoConsultFee) || 700);
    const treatmentsJson = JSON.stringify(current.treatments);

    await db.execute(sql`DELETE FROM clinic_pricing_config`);
    await db.execute(
      sql`INSERT INTO clinic_pricing_config (in_clinic_fee, video_consult_fee, treatments_json, updated_at) VALUES (${cleanInClinic}, ${cleanVideo}, ${treatmentsJson}::jsonb, NOW())`
    );

    revalidatePath("/", "layout");
    revalidatePath("/treatments");
    revalidatePath("/contact");
    revalidatePath("/patient/book");
    revalidatePath("/doctor/dashboard");

    return {
      success: true,
      inClinicFee: cleanInClinic,
      videoConsultFee: cleanVideo,
    };
  } catch (err: any) {
    console.error("Error updating consultation fees:", err);
    return { success: false, error: err?.message || "Failed to update fees." };
  }
}

export async function saveClinicTreatmentAction(item: TreatmentItemConfig) {
  try {
    const current = await getClinicTreatmentsAndFees();
    const cleanSlug =
      item.slug?.trim() ||
      item.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const updatedItem: TreatmentItemConfig = {
      ...item,
      slug: cleanSlug,
      titleHi: item.titleHi?.trim() || item.title.trim(),
      categoryHi: item.categoryHi?.trim() || item.category.trim(),
      descriptionHi: item.descriptionHi?.trim() || item.description.trim(),
      durationHi: item.durationHi?.trim() || item.duration.trim(),
      priceHi: item.priceHi?.trim() || item.price.trim(),
    };

    const exists = current.treatments.some((t) => t.slug === cleanSlug);
    const updatedTreatments = exists
      ? current.treatments.map((t) => (t.slug === cleanSlug ? updatedItem : t))
      : [...current.treatments, updatedItem];

    const jsonStr = JSON.stringify(updatedTreatments);

    await db.execute(sql`DELETE FROM clinic_pricing_config`);
    await db.execute(
      sql`INSERT INTO clinic_pricing_config (in_clinic_fee, video_consult_fee, treatments_json, updated_at) VALUES (${current.inClinicFee}, ${current.videoConsultFee}, ${jsonStr}::jsonb, NOW())`
    );

    revalidatePath("/", "layout");
    revalidatePath("/treatments");
    revalidatePath("/doctor/dashboard");

    return { success: true, treatments: updatedTreatments };
  } catch (err: any) {
    console.error("Error saving treatment:", err);
    return {
      success: false,
      error: err?.message || "Failed to save treatment.",
    };
  }
}

export async function deleteClinicTreatmentAction(slug: string) {
  try {
    const current = await getClinicTreatmentsAndFees();
    const filtered = current.treatments.filter((t) => t.slug !== slug);
    const jsonStr = JSON.stringify(filtered);

    await db.execute(sql`DELETE FROM clinic_pricing_config`);
    await db.execute(
      sql`INSERT INTO clinic_pricing_config (in_clinic_fee, video_consult_fee, treatments_json, updated_at) VALUES (${current.inClinicFee}, ${current.videoConsultFee}, ${jsonStr}::jsonb, NOW())`
    );

    revalidatePath("/", "layout");
    revalidatePath("/treatments");
    revalidatePath("/doctor/dashboard");

    return { success: true, treatments: filtered };
  } catch (err: any) {
    return {
      success: false,
      error: err?.message || "Failed to delete treatment.",
    };
  }
}