An interactive full-stack vocabulary trainer designed to help users master English words through a dynamic dictionary and an interactive quiz system.

Tech Stack:
Backend: C++ 20, Crow (REST API), mongo-cxx-driver (MongoDB), nlohmann/json.
Frontend: React, Vite, Tailwind CSS.
Database: MongoDB (NoSQL).

1. The entry point of the application provides a comprehensive overview of the project’s technical core. It dynamically displays metadata about the creator, the specific technology stack used, linked libraries, and the underlying architectural patterns (RESTful API).

   ![pet_eng_1](https://github.com/user-attachments/assets/d97c902e-4408-4de5-8997-e3d8e54977d5)

2. The application features a robust dictionary module that fetches and displays the complete list of vocabulary stored in the MongoDB database. Each entry includes the original English term and its various Russian translations.

   ![pet_eng_2](https://github.com/user-attachments/assets/8f9983b9-52b5-419f-ab1f-b0c1a79b8cf4)

3. To ensure efficient navigation, the dictionary includes a real-time search feature. Users can instantly filter the word list by typing in either English or Russian, allowing for quick reference and retrieval of specific terms.

   ![pet_eng_3](https://github.com/user-attachments/assets/097df3b7-ad92-402c-9f25-697d186827f3)

4. The core learning mechanic of the app is the Quiz mode. It utilizes an intelligent backend aggregation pipeline to select a random batch of words that the user has not yet mastered. This ensures that the learning process remains focused on new or challenging vocabulary.

   ![pet_eng_4](https://github.com/user-attachments/assets/0de52794-034e-4ee5-9979-7157f050e7a6)

5. In this mode, users interact with "flip cards." After seeing an English word, the user must provide the correct Russian translation. Validation: The system checks the input against multiple possible correct translations stored in the database. Status Update: Upon a correct answer, the backend updates the word's status to learned: true using an atomic update, ensuring that the word is removed from future quiz rotations. Feedback: If the user exhausts their attempts, the system reveals the correct translations to facilitate the learning process.

  ![pet_eng_5](https://github.com/user-attachments/assets/871731c5-648b-4b2e-b176-27fd40c7ebce)
