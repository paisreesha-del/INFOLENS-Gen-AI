Yes — if you want your GitHub README to show **both the development procedure and the commands needed to run InfoLens**, use this version.

# InfoLens – AI-Powered Fake News Detection & Information Analysis

## 📌 About the Project

**InfoLens** is a web-based application that uses AI to analyze news content and provide insights that can help users identify potentially misleading or unreliable information.

The project was developed as part of the **Certification Course on Intelligent Application Development with Generative AI**, conducted by **KLE BCA DWD** in association with **SeminarRoom**, under the guidance of **Ankita Singh**.

---

## 🎯 Objective

The main objective of InfoLens is to help users analyze online news content and become more aware of fake news and misinformation.

---

## 🛠️ Tech Stack

* HTML
* CSS
* JavaScript
* Python
* Flask
* Generative AI
* API Integration
* JSON

---

# 🔄 Development Procedure

## Step 1: Create the Project Folder

Create a folder for the project:

```bash
mkdir InfoLens
cd InfoLens
```

---

## Step 2: Create a Python Virtual Environment

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

---

## Step 3: Install Required Libraries

Install the required Python packages:

```bash
pip install flask
```

Install other libraries required by the project:

```bash
pip install requests
```

If environment variables are used:

```bash
pip install python-dotenv
```

---

## Step 4: Create the Project Structure

The project was organized into frontend and backend components.

```text
InfoLens/
│
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── script.js
```

---

## Step 5: Develop the Frontend

The user interface was created using **HTML and CSS**.

JavaScript was used to:

* Handle user interactions
* Collect the news content
* Send requests to the backend
* Receive the response
* Display the result

---

## Step 6: Develop the Backend

The backend was developed using **Python and Flask**.

Flask handles requests from the frontend and connects the application with the AI service.

The application can be started using:

```bash
python app.py
```

---

## Step 7: Integrate the AI Service

An AI service was integrated into InfoLens to analyze the news content submitted by the user.

The backend sends the content to the AI service and receives the generated analysis.

---

## Step 8: API Integration

The application communicates with the AI service through an API.

The general process is:

```text
User Input
    ↓
Frontend
    ↓
Flask Backend
    ↓
AI API
    ↓
AI Analysis
    ↓
Flask Backend
    ↓
Frontend
    ↓
Result
```

---

## Step 9: JSON Data Handling

JSON is used to exchange structured information between the frontend, backend, and API.

Example:

```json
{
  "text": "News content entered by the user"
}
```

The backend processes the request and returns the analysis result to the frontend.

---

## Step 10: Create Requirements File

Create a `requirements.txt` file containing the libraries required by the project.

You can generate it using:

```bash
pip freeze > requirements.txt
```

This allows other users to install the required dependencies easily.

---

## Step 11: Test the Application

Run the Flask application:

```bash
python app.py
```

Open the local address shown in the terminal, usually:

```text
http://127.0.0.1:5000/
```

Test the application with different news content.

Check:

* Input functionality
* Analysis button
* API connection
* AI response
* Result display
* Error handling

---

## Step 12: Debugging

During development, errors were identified and fixed through testing.

The application was checked for:

* Frontend errors
* Backend errors
* API communication errors
* Incorrect responses
* JSON formatting issues
* Button functionality
* Result display issues

---

# ⚙️ How to Run the Project

## 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

## 2. Open the Project Folder

```bash
cd InfoLens
```

## 3. Create a Virtual Environment

```bash
python -m venv venv
```

## 4. Activate the Environment

Windows:

```bash
venv\Scripts\activate
```

## 5. Install Dependencies

```bash
pip install -r requirements.txt
```

## 6. Configure the API Key

If the project requires an API key, store it as an environment variable or in a `.env` file.

**Do not upload your API key to GitHub.**

## 7. Run the Application

```bash
python app.py
```

## 8. Open the Application

Open:

```text
http://127.0.0.1:5000/
```

---

# 📂 Project Structure

```text
InfoLens/
│
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── script.js
```

---

# ✨ Features

* 📰 News content analysis
* 🔍 AI-powered analysis
* 💻 Simple web interface
* ⚡ Fast results
* 📊 Easy-to-understand output
* 🔗 API integration
* 🌐 Web-based application

---

# 📚 What I Learned

Through this project, I gained practical experience in:

* HTML, CSS and JavaScript
* Python and Flask
* Frontend and backend integration
* API integration
* JSON data handling
* AI integration
* Prompt design
* Testing and debugging
* Building a complete web application

---

# 🚀 Future Improvements

* News URL analysis
* Analysis history
* Improved result presentation
* Enhanced user interface
* Online deployment
* Additional information verification features

---


---

## 👩‍💻 Project Summary

InfoLens demonstrates how AI and web development can be combined to create a practical solution for analyzing online information and addressing the problem of misinformation.

