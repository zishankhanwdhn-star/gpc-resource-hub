from django.core.management.base import BaseCommand
from django.conf import settings
from api.models import User, Branch, Semester, Subject, Unit


CSE_DATA = {
    1: [
        ("Engineering Mathematics-I", "MA-101", ["Matrices", "Differential Calculus", "Integral Calculus", "Vector Calculus", "Complex Numbers"]),
        ("Engineering Physics", "PH-101", ["Mechanics", "Waves", "Optics", "Thermodynamics", "Modern Physics"]),
        ("Communication Skills", "HU-101", ["Grammar", "Technical Writing", "Presentation", "Group Discussion", "Interview Skills"]),
        ("Engineering Graphics", "ME-101", ["Drawing Conventions", "Orthographic Projections", "Isometric Views", "Sectional Views", "AutoCAD Basics"]),
    ],
    2: [
        ("Engineering Mathematics-II", "MA-201", ["Differential Equations", "Fourier Series", "Laplace Transforms", "Partial DEs", "Numerical Methods"]),
        ("Programming in C", "CS-201", ["Intro to C", "Control Structures", "Functions & Arrays", "Pointers & Strings", "File Handling"]),
        ("Digital Electronics", "EC-201", ["Number Systems", "Boolean Algebra", "Logic Gates", "Combinational Circuits", "Sequential Circuits"]),
        ("Data Structures", "CS-202", ["Arrays & Linked Lists", "Stacks & Queues", "Trees", "Graphs", "Sorting & Searching"]),
    ],
    3: [
        ("OOP with Java", "CS-301", ["Java Basics", "Inheritance & Polymorphism", "Exception Handling", "Packages & Interfaces", "Multithreading"]),
        ("Computer Organization", "CS-302", ["Basic Structure", "Register Transfer", "Processor Design", "Memory Organization", "I/O Organization"]),
        ("Database Management", "CS-303", ["Intro to DBMS", "Relational Model", "SQL", "Normalization", "Transaction Management"]),
        ("Operating Systems", "CS-304", ["Process Management", "Memory Management", "File Systems", "Deadlocks", "I/O Systems"]),
    ],
    4: [
        ("Computer Networks", "CS-401", ["Network Models", "Data Link Layer", "Network Layer", "Transport Layer", "Application Layer"]),
        ("Software Engineering", "CS-402", ["SDLC Models", "Requirements", "Design", "Testing", "Project Management"]),
        ("Web Technologies", "CS-403", ["HTML & CSS", "JavaScript & DOM", "PHP & MySQL", "Web Frameworks", "Web Security"]),
        ("Theory of Computation", "CS-404", ["Finite Automata", "Regular Expressions", "CFG", "Pushdown Automata", "Turing Machines"]),
    ],
    5: [
        ("Artificial Intelligence", "CS-501", ["Problem Solving", "Search Strategies", "Knowledge Representation", "ML Basics", "NLP"]),
        ("Advanced Java", "CS-502", ["JDBC & Servlets", "JSP & MVC", "Spring Basics", "Hibernate", "Web Services"]),
        ("Information Security", "CS-503", ["Cryptography", "Symmetric Encryption", "Asymmetric Encryption", "Network Security", "Ethical Hacking"]),
    ],
    6: [
        ("Machine Learning", "CS-601", ["Linear Regression", "Classification", "Clustering", "Neural Networks", "Model Evaluation"]),
        ("Cloud Computing", "CS-602", ["Cloud Concepts", "Virtualization", "AWS/Azure Basics", "Containers & Docker", "Cloud Security"]),
        ("Project Work", "CS-603", ["Project Planning", "Design Phase", "Development", "Testing", "Documentation"]),
    ],
}

BRANCHES = [
    ("Computer Science Engineering", "CSE"),
    ("Mechanical Engineering", "ME"),
    ("Electrical Engineering", "EE"),
    ("Civil Engineering", "CE"),
    ("Electronics & Communication", "EC"),
    ("Information Technology", "IT"),
]


class Command(BaseCommand):
    help = 'Seed initial data'

    def handle(self, *args, **kwargs):
        # Admin user
        admin_email = settings.__dict__.get('ADMIN_EMAIL', 'admin@gpcwaidhan.ac.in')
        admin_password = settings.__dict__.get('ADMIN_PASSWORD', 'Admin@123')
        # Read from os.environ
        import os
        admin_email = os.getenv('ADMIN_EMAIL', 'admin@gpcwaidhan.ac.in')
        admin_password = os.getenv('ADMIN_PASSWORD', 'Admin@123')

        if not User.objects.filter(email=admin_email).exists():
            User.objects.create_superuser(
                username=admin_email, email=admin_email,
                password=admin_password, full_name='Admin', role='admin'
            )
            self.stdout.write(f'[+] Admin: {admin_email}')

        # Branches + 6 semesters each
        for name, code in BRANCHES:
            branch, _ = Branch.objects.get_or_create(code=code, defaults={'name': name})
            for n in range(1, 7):
                Semester.objects.get_or_create(branch=branch, number=n)

        self.stdout.write('[+] Branches + Semesters seeded')

        # CSE full subjects + units
        cse = Branch.objects.get(code='CSE')
        for sem_num, subjects in CSE_DATA.items():
            sem = Semester.objects.get(branch=cse, number=sem_num)
            for subj_name, subj_code, unit_titles in subjects:
                subj, created = Subject.objects.get_or_create(
                    code=subj_code,
                    defaults={'name': subj_name, 'semester': sem}
                )
                if created:
                    for i, title in enumerate(unit_titles, 1):
                        Unit.objects.get_or_create(subject=subj, number=i, defaults={'title': title})

        self.stdout.write('[+] CSE subjects + units seeded')
        self.stdout.write(self.style.SUCCESS('✅ Seed complete!'))
