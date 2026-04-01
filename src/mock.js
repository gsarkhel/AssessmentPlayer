export const qlist = [
  {
    id: 29,
    slug: "planets-quiz",
    title: "Which planets are shown in the images?",
    type: "MultipleChoice",
    options: {
      choices: [
        {
          label: "Venus",
          value: "venus",
          is_correct: true,
          media_url: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=300&h=200&fit=crop",
          media_type: "image"
        },
        {
          label: "Earth",
          value: "earth",
          is_correct: true,
          media_url: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=300&h=200&fit=crop",
          media_type: "image"
        },
        {
          label: "Solar House",
          value: "solar_house",
          is_correct: false,
          media_url: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=300&h=200&fit=crop",
          media_type: "image"
        },
        {
          label: "Mars",
          value: "mars",
          is_correct: true,
          media_url: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=300&h=200&fit=crop",
          media_type: "image"
        },
        {
          label: "Jupiter",
          value: "jupiter",
          is_correct: false,
          media_url: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=300&h=200&fit=crop",
          media_type: "image"
        }
      ],
      multiple: true,
    },
    media_type: null,
    media_url: null,
    language: "en",
    tags: ["science", "planets", "space"],
    answer: ["venus", "earth", "mars"],
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [],
    created_at: "2025-05-13T04:39:28.000000Z",
    updated_at: "2025-05-13T04:39:28.000000Z",
    deleted_at: null,
  },
  {
    id: 28,
    slug: "true-false-single-choice",
    title: "True or False Question",
    type: "SingleChoice",
    questionText: "The horse is a wild animal.",
    options: {
      choices: [
        {
          label: "True",
          value: "true",
          is_correct: true,
        },
        {
          label: "False",
          value: "false",
          is_correct: false,
        },
      ],
      multiple: false,
    },
    media_type: null,
    media_url: null,
    language: "en",
    tags: [],
    answer: "true",
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [],
    created_at: "2025-05-13T04:39:28.000000Z",
    updated_at: "2025-05-13T04:39:28.000000Z",
    deleted_at: null,
  },
  {
    id: 26,
    slug: "single-choice-barrier",
    title: "What happens when the barrier bar is raised?",
    type: "SingleChoice",
    options: {
      choices: [
        {
          label: "All eight of the barrier bar switches open",
          value: "option1",
          is_correct: true,
        },
        {
          label: "Auxiliary Alternator excitation is enabled",
          value: "option2",
          is_correct: false,
        },
        {
          label: "Auxiliary Alternator excitation is disabled",
          value: "option3",
          is_correct: false,
        },
        {
          label: "Traction Alternator continues to operate",
          value: "option4",
          is_correct: false,
        },
      ],
      multiple: false,
    },
    media_type: null,
    media_url: null,
    language: "en",
    tags: [],
    answer: "option1",
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [],
    created_at: "2025-05-13T04:39:28.000000Z",
    updated_at: "2025-05-13T04:39:28.000000Z",
    deleted_at: null,
  },
  {
    id: 27,
    slug: "single-choice-with-images",
    title: "Which component is shown in the image?",
    type: "SingleChoice",
    options: {
      choices: [
        {
          label: "Circuit Breaker",
          value: "option1",
          is_correct: true,
          side_media_url: "https://via.placeholder.com/40x40/3685c0/ffffff?text=CB",
          side_media_type: "image"
        },
        {
          label: "Transformer",
          value: "option2",
          is_correct: false,
          side_media_url: "https://via.placeholder.com/40x40/059669/ffffff?text=TR",
          side_media_type: "image"
        },
        {
          label: "Generator",
          value: "option3",
          is_correct: false,
          side_media_url: "https://via.placeholder.com/40x40/dc2626/ffffff?text=GN",
          side_media_type: "image"
        },
        {
          label: "Motor",
          value: "option4",
          is_correct: false,
          side_media_url: "https://via.placeholder.com/40x40/d97706/ffffff?text=MT",
          side_media_type: "image"
        },
      ],
      multiple: false,
    },
    media_type: null,
    media_url: null,
    language: "en",
    tags: [],
    answer: "option1",
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [],
    created_at: "2025-05-13T04:39:28.000000Z",
    updated_at: "2025-05-13T04:39:28.000000Z",
    deleted_at: null,
  },
  {
    id: 25,
    slug: "true-false",
    title: "The earth is flat.",
    type: "TrueFalse",
    options: {
      choices: [
        {
          label: "True",
          value: "true",
          is_correct: true,
        },
        {
          label: "False",
          value: "false",
          is_correct: false,
        },
      ],
      multiple: false,
    },
    media_type: null,
    media_url: null,
    language: "en",
    tags: [],
    answer: "0",
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [],
    created_at: "2025-05-13T04:39:28.000000Z",
    updated_at: "2025-05-13T04:39:28.000000Z",
    deleted_at: null,
  },
  {
    id: 24,
    slug: "what-is-2-2-10",
    title: "What is 2 + 2?",
    type: "MultipleChoice",
    options: {
      multiple: false,
      required: true,
      choices: [
        {
          label: "2",
          value: "2",
          is_correct: false,
        },
        {
          label: "4",
          value: "4",
          is_correct: true,
        },
        {
          label: "6",
          value: "6",
          is_correct: false,
        },
      ],
    },
    media_type: null,
    media_url: null,
    language: "en",
    tags: [],
    answer: "4",
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [
      {
        id: 1,
        name: "Science Basics",
      },
      {
        id: 2,
        name: "World History",
      },
      {
        id: 4,
        name: "sssqq",
      },
    ],
    created_at: "2025-05-07T04:54:04.000000Z",
    updated_at: "2025-05-07T04:54:04.000000Z",
    deleted_at: null,
  },
  {
    id: 23,
    slug: "what-is-2-2-9",
    title: "Rank the following in order of importance:",
    type: "Ranking",
    language: "en",
    question_bank_id: 1,
    options: {
      required: true,
      choices: [
        {
          label: "Wealth",
          value: "wealth",
          correctRank: 4,
        },
        {
          label: "Career",
          value: "career",
          correctRank: 3,
        },
        {
          label: "Relationships",
          value: "relationships",
          correctRank: 2,
        },
        {
          label: "Health",
          value: "health",
          correctRank: 1,
        },
      ],
    },
    answer: {
      1: "health",
      2: "relationships",
      3: "career",
      4: "wealth",
    },

    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [
      {
        id: 1,
        name: "Science Basics",
      },
      {
        id: 2,
        name: "World History",
      },
      {
        id: 4,
        name: "sssqq",
      },
    ],
    created_at: "2025-04-28T05:33:38.000000Z",
    updated_at: "2025-04-28T05:33:38.000000Z",
    deleted_at: null,
  },
  {
    id: 22,
    slug: "what-is-2-2-8",
    title: "Match the animals with their sounds.",
    type: "Matching",
    column: ["Column A", "Column B"],
    options: {
      required: true,
      choices: [
        {
          label: "Cow",
          value: "cow",
        },
        {
          label: "Dog",
          value: "dog",
        },
        {
          label: "Cat",
          value: "cat",
        },
        {
          label: "Duck",
          value: "duck",
        },
      ],
    },
    media_type: "image",
    media_url: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=469&h=364&fit=crop",
    language: "en",
    tags: [],
    answer: {},
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [
      {
        id: 2,
        name: "World History",
      },
      {
        id: 4,
        name: "sssqq",
      },
    ],
    created_at: "2025-04-28T05:29:29.000000Z",
    updated_at: "2025-04-28T05:29:29.000000Z",
    deleted_at: null,
  },
  {
    id: 26,
    slug: "matching-text-only",
    title: "Lorem ipsum dolor sit amet, consectetur adipiscing elit?",
    type: "Matching",
    column: ["Column A", "Column B"],
    options: {
      required: true,
      choices: [
        {
          label: "List 1",
          value: "list1",
        },
        {
          label: "List 2",
          value: "list2",
        },
        {
          label: "List 3",
          value: "list3",
        },
        {
          label: "List 4",
          value: "list4",
        },
      ],
    },
    media_type: null,
    media_url: null,
    language: "en",
    tags: [],
    answer: {},
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [],
    created_at: "2025-05-13T04:39:28.000000Z",
    updated_at: "2025-05-13T04:39:28.000000Z",
    deleted_at: null,
  },
  {
    id: 27,
    slug: "matching-text-with-side-image",
    title: "Lorem ipsum dolor sit amet, consectetur adipiscing elit?",
    type: "Matching",
    column: ["Column A", "Column B"],
    options: {
      required: true,
      choices: [
        {
          label: "List 1",
          value: "list1",
          sideImage: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=100&h=75&fit=crop",
        },
        {
          label: "List 2",
          value: "list2",
          sideImage: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=100&h=75&fit=crop",
        },
        {
          label: "List 3",
          value: "list3",
          sideImage: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=100&h=75&fit=crop",
        },
        {
          label: "List 4",
          value: "list4",
          sideImage: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=100&h=75&fit=crop",
        },
      ],
    },
    media_type: null,
    media_url: null,
    language: "en",
    tags: [],
    answer: {},
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [],
    created_at: "2025-05-13T04:39:28.000000Z",
    updated_at: "2025-05-13T04:39:28.000000Z",
    deleted_at: null,
  },
  {
    id: 28,
    slug: "matching-image-with-text",
    title: "Lorem ipsum dolor sit amet, consectetur adipiscing elit?",
    type: "Matching",
    column: ["Column A", "Column B"],
    options: {
      required: true,
      choices: [
        {
          label: "List 1",
          value: "list1",
          image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=280&h=160&fit=crop",
        },
        {
          label: "List 2",
          value: "list2",
          image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=280&h=160&fit=crop",
        },
        {
          label: "List 3",
          value: "list3",
          image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=280&h=160&fit=crop",
        },
        {
          label: "List 4",
          value: "list4",
          image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=280&h=160&fit=crop",
        },
      ],
    },
    media_type: null,
    media_url: null,
    language: "en",
    tags: [],
    answer: {},
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [],
    created_at: "2025-05-13T04:39:28.000000Z",
    updated_at: "2025-05-13T04:39:28.000000Z",
    deleted_at: null,
  },
  {
    id: 29,
    slug: "matching-text-with-side-image-question",
    title: "Lorem ipsum dolor sit amet, consectetur adipiscing elit?",
    type: "Matching",
    column: ["Column A", "Column B"],
    options: {
      required: true,
      choices: [
        {
          label: "List 1",
          value: "list1",
        },
        {
          label: "List 2",
          value: "list2",
        },
        {
          label: "List 3",
          value: "list3",
        },
        {
          label: "List 4",
          value: "list4",
        },
      ],
    },
    media_type: "image",
    media_url: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=400&h=300&fit=crop",
    language: "en",
    tags: [],
    answer: {},
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [],
    created_at: "2025-05-13T04:39:28.000000Z",
    updated_at: "2025-05-13T04:39:28.000000Z",
    deleted_at: null,
  },
  {
    title:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod? ",
    type: "LikertScale",
    answer: "4",
    language: "en",
    question_bank_id: 1,
    options: {
      max: 5,
      labelLeft: "Not at all satisfied",
      labelRight: "Extremely Satisfied",
      required: true,
      choices: [
        {
          label: "1",
          value: "1",
          is_correct: false,
        },
        {
          label: "2",
          value: "2",
          is_correct: false,
        },
        {
          label: "3",
          value: "3",
          is_correct: false,
        },
        {
          label: "4",
          value: "4",
          is_correct: true,
        },
        {
          label: "5",
          value: "5",
          is_correct: false,
        },
      ],
    },

    id: 21,
    slug: "what-is-2-2-7",

    media_type: null,
    media_url: null,

    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    question_banks: [
      {
        id: 2,
        name: "World History",
      },
      {
        id: 4,
        name: "sssqq",
      },
    ],
    created_at: "2025-04-28T05:28:59.000000Z",
    updated_at: "2025-04-28T05:28:59.000000Z",
    deleted_at: null,
  },
];

export const OJTList = [
  {
    id: 17,
    custom_id: "OJTT0014",
    group_id: "0b9c582a-48f8-4d64-8f0a-98859287c09f",
    slug: "fire-safety-drill-en",
    title: "Fire Safety Drill",
    description: "Conduct a fire safety drill.",
    language: "en",
    external_reference_link: "https://example.com/reference",
    media_type: "video",
    media_url:
      "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
    tags: "safety, drill, fire",
    created_by: 1,
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    task_lists: [
      {
        id: 1,
        title: "Basic Safety Protocols",
      },
    ],
    created_at: "2025-05-22T08:15:39.000000Z",
    updated_at: "2025-05-22T08:15:39.000000Z",
    available_languages: ["en", "es"],
    translated: [
      {
        id: 18,
        slug: "simulacro-de-seguridad-contra-incendios-es",
        language: "es",
        title: "Simulacro de Seguridad Contra Incendios",
        description: "Realizar un simulacro de seguridad contra incendios.",
        external_reference_link: "https://example.com/reference",
        media_type: "image",
        media_url:
          "https://images.pexels.com/photos/20787/pexels-photo.jpg?auto=compress&cs=tinysrgb&h=350",
        tags: "seguridad, simulacro, incendio",
      },
    ],
  },
  {
    id: 15,
    custom_id: "OJTT0012",
    group_id: "951b1700-cca8-45c4-9abb-cbcac561ae5a",
    slug: "fire-safety-drill-3",
    title: "Fire Safety Drill",
    description: "Conduct a fire safety drill.",
    language: "en",
    external_reference_link: "https://example.com/reference",
    media_type: "video",
    media_url: "https://example.com/media.mp4",
    tags: "safety, drill, fire",
    created_by: 1,
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    task_lists: [
      {
        id: 1,
        title: "Basic Safety Protocols",
      },
    ],
    created_at: "2025-05-22T08:14:39.000000Z",
    updated_at: "2025-05-22T08:14:39.000000Z",
    available_languages: ["en", "es"],
    translated: [
      {
        id: 16,
        slug: "simulacro-de-seguridad-contra-incendios",
        language: "es",
        title: "Simulacro de Seguridad Contra Incendios",
        description: "Realizar un simulacro de seguridad contra incendios.",
        external_reference_link: "https://example.com/reference",
        media_type: "video",
        media_url: "https://example.com/media.mp4",
        tags: "seguridad, simulacro, incendio",
      },
    ],
  },
  {
    id: 6,
    custom_id: "OJTT0006",
    group_id: null,
    slug: "fire-safety-drill",
    title: "Fire Safety Drill",
    description: "<p>Conduct a fire safety drill.</p>",
    language: "en",
    external_reference_link: null,
    media_type: null,
    media_url: null,
    tags: null,
    created_by: 1,
    creator: {
      id: 1,
      name: "Super Admin",
      email: "admin@example.com",
    },
    task_lists: [
      {
        id: 1,
        title: "Basic Safety Protocols",
      },
      {
        id: 8,
        title: "title1",
      },
      {
        id: 11,
        title: "dummy dta",
      },
    ],
    created_at: "2025-04-29T07:33:59.000000Z",
    updated_at: "2025-05-14T04:15:15.000000Z",
    available_languages: ["en"],
    translated: [],
  },
  {
    id: 1,
    custom_id: "OJTT0001",
    group_id: null,
    slug: "fire-safety-training",
    title: "Fire Safety Training",
    description: "Learn how to handle fire emergencies.",
    language: "en",
    external_reference_link: null,
    media_type: null,
    media_url: null,
    tags: null,
    created_by: 2,
    creator: {
      id: 2,
      name: "Content Author",
      email: "author@example.com",
    },
    task_lists: [
      {
        id: 1,
        title: "Basic Safety Protocols",
      },
      {
        id: 4,
        title: "Equipment Handling",
      },
      {
        id: 8,
        title: "title1",
      },
      {
        id: 11,
        title: "dummy dta",
      },
    ],
    created_at: "2025-04-29T07:13:33.000000Z",
    updated_at: "2025-04-29T07:13:33.000000Z",
    available_languages: ["en"],
    translated: [],
  },
];
export const assessmentData = {
  assessmentID: "test-package-23mar-8questions",
  // user: "test",
  // student: "test",
  user: "607e5964a283100102dcc43c66b00000", // denies
  student: "607e5964a283100102dcc43c66b00000",
  // user: "0488b878fafc01deffae9a490c58a33c", // robert scorm i
  // student: "0488b878fafc01deffae9a490c58a33c",
};
export const OJTData = { OJTID: "77", user: "Test User" };
export const assessmentOBJ = {
  id: "project-development",
  title: "Sample Assessment",
  description: "This is a sample assessment for testing purposes",
  pass_score_percentage: 70,
  attempt_limit: 3,
  time_limit_minutes: 30,
  is_graded: true,
  languages: ["en", "ar"],
  questions: [
    {
      id: 1,
      title: "What is 2 + 2?",
      type: "SingleChoice",
      options: {
        choices: [
          { label: "2", value: "2", is_correct: false },
          { label: "4", value: "4", is_correct: true },
          { label: "6", value: "6", is_correct: false },
        ],
        multiple: false,
      },
      media_type: null,
      media_url: null,
      language: "en",
      tags: [],
      answer: "4",
    },
    {
      id: 2,
      title: "The earth is round.",
      type: "TrueFalse",
      options: {
        choices: [
          { label: "True", value: "true", is_correct: true },
          { label: "False", value: "false", is_correct: false },
        ],
        multiple: false,
      },
      media_type: null,
      media_url: null,
      language: "en",
      tags: [],
      answer: "0",
    },
    {
      id: 3,
      title: "Which of the following are prime numbers? (Select all that apply)",
      type: "MultipleChoice",
      options: {
        choices: [
          { label: "2", value: "2", is_correct: true },
          { label: "4", value: "4", is_correct: false },
          { label: "5", value: "5", is_correct: true },
          { label: "6", value: "6", is_correct: false },
          { label: "7", value: "7", is_correct: true },
        ],
        multiple: true,
      },
      media_type: null,
      media_url: null,
      language: "en",
      tags: [],
      answer: ["2", "5", "7"],
    },
    {
      id: 4,
      title: "Rank the following in order of importance:",
      type: "Ranking",
      options: {
        required: true,
        choices: [
          {
            label: "Health",
            value: "health",
            correctRank: 1,
          },
          {
            label: "Relationships",
            value: "relationships",
            correctRank: 2,
          },
          {
            label: "Career",
            value: "career",
            correctRank: 3,
          },
          {
            label: "Wealth",
            value: "wealth",
            correctRank: 4,
          },
        ],
      },
      media_type: null,
      media_url: null,
      language: "en",
      tags: [],
      answer: {
        1: "health",
        2: "relationships",
        3: "career",
        4: "wealth",
      },
    },
    {
      id: 5,
      title: "Match the animals with their sounds.",
      type: "Matching",
      column: ["Column A", "Column B"],
      options: {
        required: true,
        choices: [
          {
            label: "Cow",
            value: "cow",
            column: "A",
          },
          {
            label: "Dog",
            value: "dog",
            column: "A",
          },
          {
            label: "Cat",
            value: "cat",
            column: "A",
          },
          {
            label: "Duck",
            value: "duck",
            column: "A",
          },
          {
            label: "Moo",
            value: "moo",
            column: "B",
          },
          {
            label: "Woof",
            value: "woof",
            column: "B",
          },
          {
            label: "Meow",
            value: "meow",
            column: "B",
          },
          {
            label: "Quack",
            value: "quack",
            column: "B",
          },
        ],
      },
      media_type: null,
      media_url: null,
      language: "en",
      tags: [],
      answer: [
        { left: "Cow", right: "Moo" },
        { left: "Dog", right: "Woof" },
        { left: "Cat", right: "Meow" },
        { left: "Duck", right: "Quack" },
      ],
    },
    {
      id: 7,
      title: "The capital of France is ___ and the capital of Italy is ___.",
      questionText: "The capital of France is ___ and the capital of Italy is ___.",
      type: "FillInTheBlank",
      options: {
        choices: [
          { label: "Paris", value: "paris", is_correct: true },
          { label: "London", value: "london", is_correct: false },
          { label: "Berlin", value: "berlin", is_correct: false },
          { label: "Rome", value: "rome", is_correct: true },
          { label: "Madrid", value: "madrid", is_correct: false },
          { label: "Vienna", value: "vienna", is_correct: false },
        ],
        multiple: false,
      },
      media_type: null,
      media_url: null,
      language: "en",
      tags: [],
      answer: ["paris", "rome"],
    },
  ],
}
