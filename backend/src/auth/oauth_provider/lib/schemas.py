from __future__ import annotations

from typing import TypedDict, NotRequired


class DiscordUser(TypedDict):
    id: str
    username: str
    discriminator: str
    global_name: str | None
    avatar: str | None
    bot: NotRequired[bool]
    system: NotRequired[bool]
    mfa_enabled: NotRequired[bool]
    banner: NotRequired[str | None]
    accent_color: NotRequired[int | None]
    locale: NotRequired[str]
    verified: NotRequired[bool]
    email: NotRequired[str | None]
    flags: NotRequired[int]
    premium_type: NotRequired[int]
    public_flags: NotRequired[int]
    avatar_decoration_data: NotRequired[str | None]


class GithubPlan(TypedDict):
    collaborators: int
    name: str
    space: int
    private_repos: int


class PublicGithubUser(TypedDict):
    login: str
    id: int
    user_view_type: NotRequired[str]
    node_id: int
    avatar_url: str
    gravatar_id: int | None
    url: str
    html_url: str
    followers_url: str
    following_url: str
    gists_url: str
    starred_url: str
    subscriptions_url: str
    organizations_url: str
    repos_url: str
    events_url: str
    received_events_url: str
    type: str
    site_admin: bool
    name: str | None
    company: str | None
    blog: str | None
    location: str | None
    email: str | None
    notification_email: NotRequired[str | None]
    hireable: bool | None
    bio: str | None
    twitter_username: NotRequired[str | None]
    public_repos: int
    public_gists: int
    followers: int
    following: int
    created_at: str
    updated_at: str
    private_gists: int
    total_private_repos: int
    owned_private_repos: int
    disk_usage: NotRequired[int]
    collaborators: int


class PrivateGithubUser(PublicGithubUser):
    two_factor_authentication: bool
    plan: NotRequired[GithubPlan]
    business_plus: NotRequired[bool]
    ldap_dn: NotRequired[str]
