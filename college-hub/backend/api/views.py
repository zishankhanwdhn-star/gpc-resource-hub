from django.http import FileResponse, JsonResponse
from django.utils import timezone
from django.db.models import Sum, Count, Q
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, Branch, Semester, Subject, Unit, Resource, AccessLog, Notification
from .serializers import (
    UserSerializer, RegisterSerializer, BranchSerializer,
    SemesterSerializer, SubjectSerializer, UnitSerializer,
    ResourceSerializer, NotificationSerializer
)


def is_admin(user):
    return user.is_authenticated and user.role == 'admin'


def notify(user, title, message, ntype='info'):
    Notification.objects.create(user=user, title=title, message=message, notif_type=ntype)


# ── Auth ──────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    s = RegisterSerializer(data=request.data)
    if not s.is_valid():
        return Response(s.errors, status=400)
    if User.objects.filter(email=request.data.get('email','')).exists():
        return Response({'detail':'Email already registered'}, status=400)
    user = s.save()
    return Response(UserSerializer(user).data, status=201)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    email    = request.data.get('email','')
    password = request.data.get('password','')
    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({'detail':'Invalid credentials'}, status=401)
    if not user.check_password(password):
        return Response({'detail':'Invalid credentials'}, status=401)
    if not user.is_active:
        return Response({'detail':'Account deactivated'}, status=403)
    tokens = RefreshToken.for_user(user)
    return Response({
        'access_token': str(tokens.access_token),
        'token_type': 'bearer',
        'user': UserSerializer(user).data
    })


@api_view(['GET','PUT'])
@permission_classes([IsAuthenticated])
def me(request):
    if request.method == 'GET':
        return Response(UserSerializer(request.user).data)
    u = request.user
    for f in ['full_name','branch','semester']:
        if f in request.data:
            setattr(u, f, request.data[f])
    u.save()
    return Response(UserSerializer(u).data)


# ── Academic ──────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([AllowAny])
def branches(request):
    return Response(BranchSerializer(Branch.objects.filter(is_active=True), many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def semesters(request, branch_id):
    sems = Semester.objects.filter(branch_id=branch_id).order_by('number')
    return Response(SemesterSerializer(sems, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def subjects(request, sem_id):
    subjs = Subject.objects.filter(semester_id=sem_id, is_active=True)
    return Response(SubjectSerializer(subjs, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def subject_detail(request, subject_id):
    try:
        s = Subject.objects.get(id=subject_id)
        return Response(SubjectSerializer(s).data)
    except Subject.DoesNotExist:
        return Response({'detail':'Not found'}, status=404)


@api_view(['GET'])
@permission_classes([AllowAny])
def units(request, subject_id):
    us = Unit.objects.filter(subject_id=subject_id)
    return Response(UnitSerializer(us, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def unit_detail(request, unit_id):
    try:
        u = Unit.objects.get(id=unit_id)
        return Response(UnitSerializer(u).data)
    except Unit.DoesNotExist:
        return Response({'detail':'Not found'}, status=404)


# ── Resources ─────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def upload_resource(request):
    file = request.FILES.get('file')
    if not file:
        return Response({'detail':'No file'}, status=400)

    ALLOWED = {'pdf','jpg','jpeg','png','doc','docx'}
    ext = file.name.rsplit('.',1)[-1].lower() if '.' in file.name else ''
    if ext not in ALLOWED:
        return Response({'detail':f'.{ext} not allowed'}, status=400)
    if file.size > 10 * 1024 * 1024:
        return Response({'detail':'File too large (max 10MB)'}, status=413)

    file_bytes = file.read()
    file_hash  = Resource.compute_hash(file_bytes)
    file.seek(0)

    if Resource.objects.filter(file_hash=file_hash).exists():
        return Response({'detail':'This file already exists'}, status=409)

    try:
        unit = Unit.objects.get(id=request.data.get('unit_id'))
    except Unit.DoesNotExist:
        return Response({'detail':'Unit not found'}, status=404)

    r = Resource.objects.create(
        title        = request.data.get('title',''),
        description  = request.data.get('description',''),
        file         = file,
        file_name    = file.name,
        file_size    = file.size,
        file_type    = ext,
        file_hash    = file_hash,
        content_type = request.data.get('content_type','notes'),
        unit         = unit,
        uploader     = request.user,
        status       = 'pending',
    )
    notify(request.user, 'Upload Received ✅',
           f'Your file "{r.title}" is under admin review.', 'info')
    return Response(ResourceSerializer(r, context={'request':request}).data, status=201)


@api_view(['GET'])
@permission_classes([AllowAny])
def unit_resources(request, unit_id):
    qs = Resource.objects.filter(unit_id=unit_id, status='approved')
    ct = request.query_params.get('content_type')
    if ct:
        qs = qs.filter(content_type=ct)
    return Response(ResourceSerializer(qs, many=True, context={'request':request}).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def search_resources(request):
    q = request.query_params.get('q','').strip()
    if not q:
        return Response([])
    qs = Resource.objects.filter(
        status='approved'
    ).filter(
        Q(title__icontains=q) | Q(description__icontains=q) | Q(file_name__icontains=q)
    )
    return Response(ResourceSerializer(qs, many=True, context={'request':request}).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_uploads(request):
    qs = Resource.objects.filter(uploader=request.user)
    return Response(ResourceSerializer(qs, many=True, context={'request':request}).data)


@api_view(['POST'])
@permission_classes([AllowAny])
def log_view(request, resource_id):
    try:
        r = Resource.objects.get(id=resource_id)
        Resource.objects.filter(id=resource_id).update(view_count=r.view_count+1)
        AccessLog.objects.create(resource=r, action='view',
            ip_address=request.META.get('REMOTE_ADDR',''))
        return Response({'ok':True})
    except Resource.DoesNotExist:
        return Response({'detail':'Not found'}, status=404)


@api_view(['GET'])
@permission_classes([AllowAny])
def download_resource(request, resource_id):
    try:
        r = Resource.objects.get(id=resource_id, status='approved')
    except Resource.DoesNotExist:
        return Response({'detail':'Not found'}, status=404)

    Resource.objects.filter(id=resource_id).update(download_count=r.download_count+1)
    AccessLog.objects.create(
        resource=r,
        user=request.user if request.user.is_authenticated else None,
        action='download',
        ip_address=request.META.get('REMOTE_ADDR','')
    )
    response = FileResponse(r.file.open('rb'), as_attachment=True, filename=r.file_name)
    return response


# ── Admin ─────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_stats(request):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    today = timezone.now().date()
    return Response({
        'total_users':      User.objects.filter(role='student').count(),
        'total_resources':  Resource.objects.filter(status='approved').count(),
        'pending_approvals':Resource.objects.filter(status='pending').count(),
        'total_downloads':  Resource.objects.aggregate(s=Sum('download_count'))['s'] or 0,
        'total_views':      Resource.objects.aggregate(s=Sum('view_count'))['s'] or 0,
        'resources_today':  Resource.objects.filter(created_at__date=today).count(),
        'new_users_today':  User.objects.filter(date_joined__date=today).count(),
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_pending(request):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    qs = Resource.objects.filter(status='pending').order_by('created_at')
    return Response(ResourceSerializer(qs, many=True, context={'request':request}).data)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def admin_approve(request, resource_id):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    try:
        r = Resource.objects.get(id=resource_id)
    except Resource.DoesNotExist:
        return Response({'detail':'Not found'}, status=404)

    new_status = request.data.get('status')
    reason     = request.data.get('rejection_reason','')
    r.status   = new_status
    r.rejection_reason = reason
    r.approved_by = request.user
    if new_status == 'approved':
        r.approved_at = timezone.now()
        notify(r.uploader, 'Upload Approved! ✅',
               f'Your file "{r.title}" is now live.', 'success')
    else:
        notify(r.uploader, 'Upload Rejected ❌',
               f'Your file "{r.title}" was rejected. Reason: {reason or "Not specified"}', 'error')
    r.save()
    return Response(ResourceSerializer(r, context={'request':request}).data)


@api_view(['GET','DELETE'])
@permission_classes([IsAuthenticated])
def admin_resource_detail(request, resource_id):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    try:
        r = Resource.objects.get(id=resource_id)
    except Resource.DoesNotExist:
        return Response({'detail':'Not found'}, status=404)
    if request.method == 'DELETE':
        r.file.delete(save=False)
        r.delete()
        return Response({'message':'Deleted'})
    return Response(ResourceSerializer(r, context={'request':request}).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_all_resources(request):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    qs = Resource.objects.all()
    s = request.query_params.get('status')
    if s:
        qs = qs.filter(status=s)
    return Response(ResourceSerializer(qs, many=True, context={'request':request}).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_users(request):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    role = request.query_params.get('role')
    qs = User.objects.all()
    if role:
        qs = qs.filter(role=role)
    return Response(UserSerializer(qs, many=True).data)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def admin_update_user(request, user_id):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    try:
        u = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'detail':'Not found'}, status=404)
    for f in ['full_name','branch','is_active']:
        if f in request.data:
            setattr(u, f, request.data[f])
    u.save()
    return Response(UserSerializer(u).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_top_subjects(request):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    subjects = Subject.objects.all()[:10]
    result = []
    for s in subjects:
        unit_ids = list(s.units.values_list('id', flat=True))
        agg = Resource.objects.filter(unit_id__in=unit_ids, status='approved').aggregate(
            v=Sum('view_count'), d=Sum('download_count'), c=Count('id')
        )
        result.append({
            'subject_id':   s.id,
            'subject_name': s.name,
            'branch':       s.semester.branch.code,
            'semester':     s.semester.number,
            'total_views':  agg['v'] or 0,
            'total_downloads': agg['d'] or 0,
            'resource_count':  agg['c'] or 0,
        })
    result.sort(key=lambda x: x['total_views'] + x['total_downloads'], reverse=True)
    return Response(result)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_top_contributors(request):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    users = User.objects.filter(role='student')
    result = []
    for u in users:
        uploads  = u.uploads.all()
        approved = uploads.filter(status='approved')
        result.append({
            'user_id':     u.id,
            'full_name':   u.full_name,
            'email':       u.email,
            'enrollment_no': u.enrollment_no,
            'upload_count':  uploads.count(),
            'approved_count': approved.count(),
            'total_downloads_on_uploads': approved.aggregate(s=Sum('download_count'))['s'] or 0,
        })
    result.sort(key=lambda x: x['approved_count'], reverse=True)
    return Response(result[:10])


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_top_files(request):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    qs = Resource.objects.filter(status='approved').order_by('-download_count')[:10]
    result = []
    for r in qs:
        result.append({
            'resource_id':   r.id,
            'title':         r.title,
            'file_name':     r.file_name,
            'content_type':  r.content_type,
            'download_count':r.download_count,
            'view_count':    r.view_count,
            'subject_name':  r.unit.subject.name,
        })
    return Response(result)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_access_logs(request):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    logs = AccessLog.objects.select_related('user','resource')[:200]
    result = []
    for l in logs:
        result.append({
            'id':          l.id,
            'action':      l.action,
            'ip_address':  l.ip_address,
            'accessed_at': l.accessed_at,
            'user':        {'full_name': l.user.full_name, 'email': l.user.email} if l.user else None,
            'resource':    {'title': l.resource.title, 'file_name': l.resource.file_name} if l.resource else None,
        })
    return Response(result)


# Admin Academic Management
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_create_subject(request):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    name = request.data.get('name','').strip()
    sem_id = request.data.get('semester_id')
    code = request.data.get('code','')
    if not name or not sem_id:
        return Response({'detail':'name and semester_id required'}, status=400)
    try:
        sem = Semester.objects.get(id=sem_id)
    except Semester.DoesNotExist:
        return Response({'detail':'Semester not found'}, status=404)
    s = Subject.objects.create(name=name, code=code, semester=sem)
    return Response({'id': s.id, 'name': s.name, 'code': s.code}, status=201)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_create_unit(request):
    if not is_admin(request.user):
        return Response({'detail':'Admin only'}, status=403)
    title = request.data.get('title','').strip()
    subj_id = request.data.get('subject_id')
    number = request.data.get('number', 1)
    if not title or not subj_id:
        return Response({'detail':'title and subject_id required'}, status=400)
    try:
        subj = Subject.objects.get(id=subj_id)
    except Subject.DoesNotExist:
        return Response({'detail':'Subject not found'}, status=404)
    u = Unit.objects.create(title=title, number=number, subject=subj,
                             description=request.data.get('description',''))
    return Response({'id': u.id, 'number': u.number, 'title': u.title}, status=201)


# ── Notifications ─────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def notifications(request):
    ns = request.user.notifications.all()[:20]
    return Response(NotificationSerializer(ns, many=True).data)


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def mark_read(request, notif_id):
    Notification.objects.filter(id=notif_id, user=request.user).update(is_read=True)
    return Response({'ok':True})


@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def mark_all_read(request):
    request.user.notifications.filter(is_read=False).update(is_read=True)
    return Response({'ok':True})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def admin_create_branch(request):
    if not is_admin(request.user):
        return Response({'detail': 'Admin only'}, status=403)
    name = request.data.get('name', '').strip()
    code = request.data.get('code', '').strip().upper()
    description = request.data.get('description', '')
    if not name or not code:
        return Response({'detail': 'name and code required'}, status=400)
    if Branch.objects.filter(code=code).exists():
        return Response({'detail': f'Branch with code {code} already exists'}, status=400)
    branch = Branch.objects.create(name=name, code=code, description=description)
    # Auto-create 6 semesters
    for n in range(1, 7):
        Semester.objects.get_or_create(branch=branch, number=n)
    return Response({'id': branch.id, 'name': branch.name, 'code': branch.code}, status=201)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def admin_delete_subject(request, subject_id):
    if not is_admin(request.user):
        return Response({'detail': 'Admin only'}, status=403)
    try:
        s = Subject.objects.get(id=subject_id)
        s.delete()
        return Response({'message': 'Deleted'})
    except Subject.DoesNotExist:
        return Response({'detail': 'Not found'}, status=404)


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def admin_delete_unit(request, unit_id):
    if not is_admin(request.user):
        return Response({'detail': 'Admin only'}, status=403)
    try:
        u = Unit.objects.get(id=unit_id)
        u.delete()
        return Response({'message': 'Deleted'})
    except Unit.DoesNotExist:
        return Response({'detail': 'Not found'}, status=404)
