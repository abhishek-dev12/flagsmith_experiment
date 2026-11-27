export type DogCategory = "Surgery" | "Puppy Care" | "Infection" | "Senior Care";

export interface RescueDog {
  id: string;
  name: string;
  age: string;
  breed: string;
  category: DogCategory;
  urgency: "Critical" | "Urgent" | "Recovery";
  condition: string;
  description: string;
  image: string;
  goalAmount: number;
  raisedAmount: number;
}

export const RESCUE_DOGS: RescueDog[] = [
  {
    id: "milo",
    name: "Milo",
    age: "3 yrs",
    breed: "Golden Retriever Mix",
    category: "Surgery",
    urgency: "Urgent",
    condition: "Fractured paw recovery",
    description:
      "Rescued with a broken front paw. Emergency surgery succeeded — now Milo needs antibiotics, clean dressings, and rest.",
    image: "/images/milo-hero.jpg",
    goalAmount: 2000,
    raisedAmount: 1420,
  },
  {
    id: "bella",
    name: "Bella",
    age: "4 mos",
    breed: "Beagle Puppy",
    category: "Puppy Care",
    urgency: "Critical",
    condition: "Parvovirus ICU care",
    description:
      "Found severely dehydrated with parvovirus. Bella is receiving round-the-clock IV fluids and antiviral meds.",
    image: "/images/bella-puppy.jpg",
    goalAmount: 1200,
    raisedAmount: 680,
  },
  {
    id: "bruno",
    name: "Bruno",
    age: "7 yrs",
    breed: "Yellow Labrador",
    category: "Senior Care",
    urgency: "Recovery",
    condition: "Heartworm & arthritis",
    description:
      "A gentle senior dog undergoing staged heartworm treatment and daily joint pain relief.",
    image: "/images/bruno-senior.jpg",
    goalAmount: 1600,
    raisedAmount: 940,
  },
  {
    id: "coco",
    name: "Coco",
    age: "2 yrs",
    breed: "Terrier Mix",
    category: "Infection",
    urgency: "Recovery",
    condition: "Severe skin infection",
    description:
      "Healing from mange and skin sores with medicated baths, antibiotics, and nutritious meals.",
    image: "/images/coco-terrier.jpg",
    goalAmount: 900,
    raisedAmount: 510,
  },
  {
    id: "rocky",
    name: "Rocky",
    age: "5 yrs",
    breed: "German Shepherd Mix",
    category: "Surgery",
    urgency: "Urgent",
    condition: "Leg trauma & splint",
    description:
      "Injured in a roadside accident. Stabilized with an orthopedic splint and needs follow-up X-rays and rehab.",
    image: "/images/rocky-shepherd.jpg",
    goalAmount: 1850,
    raisedAmount: 1150,
  },
  {
    id: "daisy",
    name: "Daisy",
    age: "1 yr",
    breed: "Cocker Spaniel Mix",
    category: "Surgery",
    urgency: "Urgent",
    condition: "Corneal eye surgery",
    description:
      "Young spaniel with a painful corneal ulcer. A quick eye procedure and drops will save her eyesight.",
    image: "/images/daisy-spaniel.jpg",
    goalAmount: 1400,
    raisedAmount: 790,
  },
];

export const DOG_CATEGORIES: readonly ("All" | DogCategory)[] = [
  "All",
  "Surgery",
  "Puppy Care",
  "Infection",
  "Senior Care",
];

export function getDogById(id: string | null | undefined): RescueDog | undefined {
  if (!id) return undefined;
  return RESCUE_DOGS.find((dog) => dog.id === id);
}
