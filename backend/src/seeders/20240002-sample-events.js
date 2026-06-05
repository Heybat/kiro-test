'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const future = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    await queryInterface.bulkInsert('Events', [
      {
        title: 'Web Development Summit 2026',
        description: 'A full-day conference covering the latest trends in web development, including React 19, AI-assisted coding, and performance optimization techniques.',
        location: 'Tech Hub Conference Center, San Francisco, CA',
        start_date: future(30),
        end_date: future(30),
        registration_deadline: future(25),
        seat_limit: 100,
        status: 'PUBLISHED',
        deleted_at: null,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'Node.js & API Design Workshop',
        description: 'Hands-on workshop exploring best practices for building secure, scalable REST APIs with Node.js, Express, and TypeScript.',
        location: 'Innovation Center, Austin, TX',
        start_date: future(45),
        end_date: future(45),
        registration_deadline: future(40),
        seat_limit: 50,
        status: 'PUBLISHED',
        deleted_at: null,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'Cloud Architecture Bootcamp',
        description: 'Intensive 2-day bootcamp on cloud-native architecture patterns, containerization with Docker, and CI/CD pipelines.',
        location: 'Digital Campus, New York, NY',
        start_date: future(60),
        end_date: future(61),
        registration_deadline: future(55),
        seat_limit: 30,
        status: 'PUBLISHED',
        deleted_at: null,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'UX & Design Systems Meetup',
        description: 'Monthly meetup for designers and frontend developers to discuss design systems, Tailwind CSS, and accessibility-first design.',
        location: 'Creative Space, Chicago, IL',
        start_date: future(15),
        end_date: future(15),
        registration_deadline: future(12),
        seat_limit: 75,
        status: 'PUBLISHED',
        deleted_at: null,
        created_at: now,
        updated_at: now,
      },
      {
        title: 'AI in Production (Draft)',
        description: 'Upcoming event about deploying ML models to production — still being planned.',
        location: 'TBD',
        start_date: future(90),
        end_date: future(90),
        registration_deadline: future(85),
        seat_limit: 200,
        status: 'DRAFT',
        deleted_at: null,
        created_at: now,
        updated_at: now,
      },
    ]);
  },
  async down(queryInterface) {
    await queryInterface.bulkDelete('Events', null, {});
  },
};
