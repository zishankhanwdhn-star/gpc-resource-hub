from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('auth/register/',    views.register),
    path('auth/login/',       views.login),
    path('auth/me/',          views.me),

    # Academic
    path('academic/branches/',                          views.branches),
    path('academic/branches/<int:branch_id>/semesters/',views.semesters),
    path('academic/semesters/<int:sem_id>/subjects/',   views.subjects),
    path('academic/subjects/<int:subject_id>/',         views.subject_detail),
    path('academic/subjects/<int:subject_id>/units/',   views.units),
    path('academic/units/<int:unit_id>/',               views.unit_detail),

    # Resources
    path('resources/upload/',                   views.upload_resource),
    path('resources/search/',                   views.search_resources),
    path('resources/my/uploads/',               views.my_uploads),
    path('resources/unit/<int:unit_id>/',        views.unit_resources),
    path('resources/<int:resource_id>/download/',views.download_resource),
    path('resources/<int:resource_id>/view/',    views.log_view),

    # Admin
    path('admin/stats/',                            views.admin_stats),
    path('admin/pending/',                          views.admin_pending),
    path('admin/resources/',                        views.admin_all_resources),
    path('admin/resources/<int:resource_id>/approve/', views.admin_approve),
    path('admin/resources/<int:resource_id>/',      views.admin_resource_detail),
    path('admin/users/',                            views.admin_users),
    path('admin/users/<int:user_id>/',              views.admin_update_user),
    path('admin/analytics/top-subjects/',           views.admin_top_subjects),
    path('admin/analytics/top-contributors/',       views.admin_top_contributors),
    path('admin/analytics/top-files/',              views.admin_top_files),
    path('admin/analytics/access-logs/',            views.admin_access_logs),
    path('admin/academic/subjects/',                views.admin_create_subject),
    path('admin/academic/units/',                   views.admin_create_unit),

    # Notifications
    path('notifications/',              views.notifications),
    path('notifications/read-all/',     views.mark_all_read),
    path('notifications/<int:notif_id>/read/', views.mark_read),
]

# Extra admin academic routes
from . import views as v2
urlpatterns += [
    path('admin/academic/branch/',            v2.admin_create_branch),
    path('admin/academic/subjects/<int:subject_id>/', v2.admin_delete_subject),
    path('admin/academic/units/<int:unit_id>/',       v2.admin_delete_unit),
]
