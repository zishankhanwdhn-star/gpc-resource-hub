from rest_framework import serializers
from .models import User, Branch, Semester, Subject, Unit, Resource, AccessLog, Notification


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id','username','full_name','email','enrollment_no','role','branch','semester','is_active','date_joined']
        read_only_fields = ['id','date_joined']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['full_name','email','enrollment_no','password','branch','semester']

    def create(self, validated_data):
        email = validated_data['email']
        user = User.objects.create_user(
            username=email,
            email=email,
            password=validated_data['password'],
            full_name=validated_data.get('full_name',''),
            enrollment_no=validated_data.get('enrollment_no') or None,
            branch=validated_data.get('branch',''),
            semester=validated_data.get('semester'),
            role='student',
        )
        return user


class BranchSerializer(serializers.ModelSerializer):
    class Meta:
        model = Branch
        fields = ['id','name','code','description','is_active']


class SemesterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Semester
        fields = ['id','number','branch_id']


class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = ['id','name','code','semester_id']


class UnitSerializer(serializers.ModelSerializer):
    resource_count = serializers.SerializerMethodField()

    class Meta:
        model = Unit
        fields = ['id','number','title','description','subject_id','resource_count']

    def get_resource_count(self, obj):
        return obj.resources.filter(status='approved').count()


class ResourceSerializer(serializers.ModelSerializer):
    uploader_name = serializers.CharField(source='uploader.full_name', read_only=True)
    file_url      = serializers.SerializerMethodField()

    class Meta:
        model = Resource
        fields = [
            'id','title','description','file_name','file_size','file_type',
            'content_type','status','rejection_reason','unit_id',
            'uploader_id','uploader_name','download_count','view_count',
            'created_at','approved_at','file_url'
        ]

    def get_file_url(self, obj):
        request = self.context.get('request')
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return None


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id','title','message','is_read','notif_type','created_at']
