from api_backend import engine, SessionLocal, Company, Department, JobPosting, User, Candidate, JobApplication
from api_backend import get_password_hash
from datetime import datetime

def create_sample_data():
    db = SessionLocal()
    try:
        # Create a sample company
        company = Company(
            name="TechCorp",
            industry="Technology",
            size="201-1000",
            location="Istanbul, Turkey",
            description="A leading technology company",
            website="https://techcorp.com",
            is_active=True
        )
        db.add(company)
        db.commit()
        db.refresh(company)
        print(f"Created company: {company.name} with ID: {company.id}")

        # Create a sample department
        department = Department(
            company_id=company.id,
            name="Software Development",
            description="Software development team"
        )
        db.add(department)
        db.commit()
        db.refresh(department)
        print(f"Created department: {department.name} with ID: {department.id}")

        # Create a sample job posting
        job_posting = JobPosting(
            company_id=company.id,
            department_id=department.id,
            title="Senior Software Engineer",
            description="We are looking for a senior software engineer to join our team.",
            requirements={
                "technical": ["Python", "React", "SQL"],
                "experience": ["5+ years", "Team leadership"],
                "education": ["Bachelor's degree in Computer Science"]
            },
            status="active",
            budget="80000-120000 TL",
            location="Istanbul, Turkey"
        )
        db.add(job_posting)
        db.commit()
        db.refresh(job_posting)
        print(f"Created job posting: {job_posting.title} with ID: {job_posting.id}")

        # Create a sample HR manager user
        hr_manager = User(
            email="hr@techcorp.com",
            hashed_password=get_password_hash("123456"),
            role="hr_manager",
            first_name="HR",
            last_name="Manager",
            company_id=company.id,
            is_active=True
        )
        db.add(hr_manager)
        db.commit()
        db.refresh(hr_manager)
        print(f"Created HR manager: {hr_manager.email}")

        # Create a sample candidate
        candidate = Candidate(
            personalInfo={
                "name": "John Doe",
                "email": "john.doe@email.com",
                "phone": "+90 555 123 4567",
                "location": "Istanbul, Turkey",
                "linkedin": "https://linkedin.com/in/johndoe",
                "website": "https://johndoe.dev",
                "birthDate": "1990-01-01",
                "avatar": None
            },
            professionalInfo={
                "currentPosition": "Software Engineer",
                "experience": "6 years",
                "department": "Software Development",
                "expectedSalary": "100000 TL",
                "availableFrom": "2024-01-01",
                "preferredWorkType": "Full-time",
                "status": "applied"
            },
            education=[
                {
                    "degree": "Bachelor of Science",
                    "school": "Istanbul Technical University",
                    "year": "2018",
                    "gpa": "3.8"
                }
            ],
            skills=[
                {"name": "Python", "level": 5},
                {"name": "React", "level": 4},
                {"name": "SQL", "level": 4}
            ],
            languages=[
                {"name": "Turkish", "level": "Native"},
                {"name": "English", "level": "Fluent"}
            ],
            certificates=[
                {
                    "name": "AWS Certified Developer",
                    "issuer": "Amazon Web Services",
                    "date": "2023-06-01"
                }
            ],
            openEnded={
                "question1": "I want to work at TechCorp because of its innovative culture and cutting-edge technology projects.",
                "question2": "I once led a project that failed due to scope creep. I learned to set clear boundaries and communicate better with stakeholders.",
                "question3": "My strong problem-solving skills and ability to work in teams make me suitable for this position."
            },
            sentiment_analysis_status="positive",
            company_id=company.id,
            job_posting_id=job_posting.id,
            status="applied"
        )
        db.add(candidate)
        db.commit()
        db.refresh(candidate)
        print(f"Created candidate: {candidate.personalInfo['name']} with ID: {candidate.id}")

        # Create a sample job application
        job_application = JobApplication(
            job_posting_id=job_posting.id,
            candidate_id=candidate.id,
            status="applied"
        )
        db.add(job_application)
        db.commit()
        db.refresh(job_application)
        print(f"Created job application with ID: {job_application.id}")

        print("\nSample data created successfully!")
        print(f"Company ID: {company.id}")
        print(f"Department ID: {department.id}")
        print(f"Job Posting ID: {job_posting.id}")
        print(f"Candidate ID: {candidate.id}")
        print(f"Job Application ID: {job_application.id}")
        print(f"HR Manager Email: {hr_manager.email}")

    except Exception as e:
        print(f"Error creating sample data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_sample_data() 