require('dotenv').config();
const db = require('./src/config/db');

const COURSES = [
  // Development Courses
  {
    title: "Web Development Fundamentals",
    description: "Master HTML, CSS, JavaScript basics and build responsive websites. Learn DOM manipulation, events, and modern web practices.",
    category: "Development",
    difficulty: "Beginner",
    image_url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "React.js Mastery",
    description: "Deep dive into React with hooks, context API, and state management. Build production-ready applications with modern patterns.",
    category: "Development",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1633356122544-f134324ef6db?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Advanced Node.js & Express",
    description: "Build scalable backend applications with Node.js. Learn async patterns, middleware, authentication, and API design best practices.",
    category: "Development",
    difficulty: "Advanced",
    image_url: "https://images.unsplash.com/photo-1627398242454-45a570519603?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Python for Backend Development",
    description: "Create robust backends with Python. Learn Django/Flask, databases, REST APIs, and deployment strategies.",
    category: "Development",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1526374965328-7f5e63aee0b9?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Database Design & SQL",
    description: "Master relational databases, SQL queries, normalization, and optimization. Learn PostgreSQL in depth.",
    category: "Development",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1544618666-ce5d1fdf3fbb?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Full Stack Web Development",
    description: "Complete guide from frontend to backend. Build complete applications with React, Node.js, and databases.",
    category: "Development",
    difficulty: "Advanced",
    image_url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },

  // System Design Courses
  {
    title: "System Design Fundamentals",
    description: "Learn scalability, load balancing, caching, and distributed systems. Design Twitter-like, YouTube-like systems.",
    category: "System Design",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Database Scalability & Sharding",
    description: "Learn horizontal scaling, database sharding, replication, and consistency models. Handle millions of users.",
    category: "System Design",
    difficulty: "Advanced",
    image_url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Microservices Architecture",
    description: "Build microservices, handle service communication, API gateways, and distributed transactions.",
    category: "System Design",
    difficulty: "Advanced",
    image_url: "https://images.unsplash.com/photo-1457305237443-44c3d5a30b66?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "High Availability & Disaster Recovery",
    description: "Design systems for 99.9% uptime. Learn failover mechanisms, redundancy, and backup strategies.",
    category: "System Design",
    difficulty: "Advanced",
    image_url: "https://images.unsplash.com/photo-1518694712202-14dd9538aa97?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Real-time Systems & Streaming",
    description: "Learn real-time data processing, message queues, event streaming with Kafka, and stream processing.",
    category: "System Design",
    difficulty: "Advanced",
    image_url: "https://images.unsplash.com/photo-1526374965328-7f5e63aee0b9?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },

  // AI & ML Courses
  {
    title: "Machine Learning Fundamentals",
    description: "Learn ML algorithms, supervised/unsupervised learning, and data preprocessing. Understand neural networks basics.",
    category: "AI & ML",
    difficulty: "Beginner",
    image_url: "https://images.unsplash.com/photo-1677442d019cecf8d13dd2efdf6ceba4?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Deep Learning & Neural Networks",
    description: "Master deep learning with TensorFlow/PyTorch. Learn CNNs, RNNs, transformers, and modern architectures.",
    category: "AI & ML",
    difficulty: "Advanced",
    image_url: "https://images.unsplash.com/photo-1677442d019cecf8d13dd2efdf6ceba4?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Natural Language Processing",
    description: "Work with text data, NLP models, BERT, GPT, and language models. Build chatbots and text generators.",
    category: "AI & ML",
    difficulty: "Advanced",
    image_url: "https://images.unsplash.com/photo-1666226215020-309d93ab4cdc?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Generative AI & LLMs",
    description: "Learn about Large Language Models, fine-tuning, prompt engineering, and building AI applications.",
    category: "AI & ML",
    difficulty: "Advanced",
    image_url: "https://images.unsplash.com/photo-1677442d019cecf8d13dd2efdf6ceba4?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Computer Vision",
    description: "Image processing, object detection, face recognition, and image classification using deep learning.",
    category: "AI & ML",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1677442d019cecf8d13dd2efdf6ceba4?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },

  // Design Courses
  {
    title: "UI/UX Design Principles",
    description: "Learn user-centered design, wireframing, prototyping, and usability principles. Create beautiful interfaces.",
    category: "Design",
    difficulty: "Beginner",
    image_url: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Advanced UI Design",
    description: "Master design systems, component libraries, typography, colors, and accessibility. Design for scale.",
    category: "Design",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Mobile App Design",
    description: "Design mobile-first applications. Learn responsive design, touch interactions, and mobile best practices.",
    category: "Design",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Web Design & CSS Mastery",
    description: "Master CSS grid, flexbox, animations, and modern styling. Create responsive and beautiful websites.",
    category: "Design",
    difficulty: "Beginner",
    image_url: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Design Thinking & Prototyping",
    description: "Learn design thinking methodology, user research, and rapid prototyping. Solve real problems.",
    category: "Design",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },

  // Soft Skills Courses
  {
    title: "Communication & Presentation Skills",
    description: "Master public speaking, presentations, and effective communication. Impress in interviews and meetings.",
    category: "Soft Skills",
    difficulty: "Beginner",
    image_url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Interview Mastery",
    description: "Ace technical and behavioral interviews. Learn strategies, common questions, and how to impress.",
    category: "Soft Skills",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Leadership & Team Management",
    description: "Develop leadership skills. Learn delegation, conflict resolution, and team motivation.",
    category: "Soft Skills",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Problem Solving & Critical Thinking",
    description: "Enhance analytical skills. Learn to break down complex problems and think creatively.",
    category: "Soft Skills",
    difficulty: "Intermediate",
    image_url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
  {
    title: "Career Development & Growth",
    description: "Advance your career. Learn networking, personal branding, and career strategies.",
    category: "Soft Skills",
    difficulty: "Beginner",
    image_url: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop",
    video_url: "https://youtube.com",
  },
];

async function seedCourses() {
  try {
    console.log('Starting course seeding...');
    
    // Check if courses already exist
    const existingCourses = await db.query('SELECT COUNT(*) FROM courses');
    const count = existingCourses.rows[0].count;
    
    if (parseInt(count) > 0) {
      console.log(`Database already contains ${count} courses. Skipping seed.`);
      console.log('To reset, run: DELETE FROM courses;');
    } else {
      console.log(`Inserting ${COURSES.length} courses...`);
      
      for (const course of COURSES) {
        const result = await db.query(
          `INSERT INTO courses (title, description, category, difficulty, image_url, video_url) 
           VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, title`,
          [
            course.title,
            course.description,
            course.category,
            course.difficulty,
            course.image_url,
            course.video_url
          ]
        );
        console.log(`✓ Created: ${result.rows[0].title}`);
      }
      
      console.log(`\n✅ Successfully seeded ${COURSES.length} courses!`);
      console.log('\nCourse Summary:');
      const summary = await db.query(
        `SELECT category, difficulty, COUNT(*) as count 
         FROM courses 
         GROUP BY category, difficulty 
         ORDER BY category, difficulty`
      );
      
      let currentCategory = '';
      summary.rows.forEach(row => {
        if (row.category !== currentCategory) {
          console.log(`\n${row.category}:`);
          currentCategory = row.category;
        }
        console.log(`  • ${row.difficulty}: ${row.count} course(s)`);
      });
    }

  } catch (err) {
    console.error('Error seeding courses:', err);
  } finally {
    process.exit();
  }
}

seedCourses();
