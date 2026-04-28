from django.db import models
from django.contrib.auth.models import AbstractUser
import hashlib


class User(AbstractUser):
    ROLE_CHOICES = [('student', 'Student'), ('admin', 'Admin')]
    role        = models.CharField(max_length=10, choices=ROLE_CHOICES, default='student')
    full_name   = models.CharField(max_length=100, blank=True)
    enrollment_no = models.CharField(max_length=50, blank=True, null=True, unique=True)
    branch      = models.CharField(max_length=100, blank=True)
    semester    = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return f"{self.full_name or self.username} ({self.role})"


class Branch(models.Model):
    name        = models.CharField(max_length=100, unique=True)
    code        = models.CharField(max_length=20, unique=True)
    description = models.TextField(blank=True)
    is_active   = models.BooleanField(default=True)

    def __str__(self): return self.code


class Semester(models.Model):
    branch      = models.ForeignKey(Branch, on_delete=models.CASCADE, related_name='semesters')
    number      = models.IntegerField()

    class Meta:
        unique_together = ('branch', 'number')
        ordering = ['number']

    def __str__(self): return f"{self.branch.code} - Sem {self.number}"


class Subject(models.Model):
    semester    = models.ForeignKey(Semester, on_delete=models.CASCADE, related_name='subjects')
    name        = models.CharField(max_length=150)
    code        = models.CharField(max_length=30, blank=True)
    is_active   = models.BooleanField(default=True)

    def __str__(self): return self.name


class Unit(models.Model):
    subject     = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='units')
    number      = models.IntegerField()
    title       = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ['number']

    def __str__(self): return f"Unit {self.number}: {self.title}"


class Resource(models.Model):
    STATUS_CHOICES = [('pending','Pending'),('approved','Approved'),('rejected','Rejected')]
    CONTENT_TYPES  = [
        ('notes','Notes'),
        ('pyq','Previous Year Questions'),
        ('important_questions','Important Questions'),
        ('syllabus','Syllabus'),
    ]

    title           = models.CharField(max_length=200)
    description     = models.TextField(blank=True)
    file            = models.FileField(upload_to='resources/')
    file_name       = models.CharField(max_length=255)
    file_size       = models.BigIntegerField(default=0)
    file_type       = models.CharField(max_length=20, blank=True)
    file_hash       = models.CharField(max_length=64, blank=True, db_index=True)
    content_type    = models.CharField(max_length=30, choices=CONTENT_TYPES)
    status          = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    rejection_reason= models.TextField(blank=True)
    unit            = models.ForeignKey(Unit, on_delete=models.CASCADE, related_name='resources')
    uploader        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='uploads')
    approved_by     = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_resources')
    download_count  = models.IntegerField(default=0)
    view_count      = models.IntegerField(default=0)
    created_at      = models.DateTimeField(auto_now_add=True)
    approved_at     = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self): return self.title

    @staticmethod
    def compute_hash(file_bytes):
        return hashlib.sha256(file_bytes).hexdigest()


class AccessLog(models.Model):
    ACTION_CHOICES = [('view','View'),('download','Download')]
    user        = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    resource    = models.ForeignKey(Resource, on_delete=models.CASCADE, related_name='logs')
    action      = models.CharField(max_length=20, choices=ACTION_CHOICES)
    ip_address  = models.CharField(max_length=50, blank=True)
    accessed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-accessed_at']


class Notification(models.Model):
    user        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title       = models.CharField(max_length=200)
    message     = models.TextField()
    is_read     = models.BooleanField(default=False)
    notif_type  = models.CharField(max_length=20, default='info')
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
