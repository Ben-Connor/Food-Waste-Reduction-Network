from pydantic import BaseModel, ConfigDict


class OAuthUserSchema(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
    )


class DiscordUserSchema(OAuthUserSchema):
    id: str
    username: str
    discriminator: str
    global_name: str | None
    avatar: str | None
    bot: bool | None = None
    system: bool | None = None
    mfa_enabled: bool | None = None
    banner: str | None = None
    accent_color: int | None = None
    locale: str | None = None
    verified: bool | None = None
    email: str | None = None
    flags: int | None = None
    premium_type: int | None = None
    public_flags: int | None = None
    avatar_decoration_data: str | None = None


class GithubPlan(BaseModel):
    collaborators: int
    name: str
    space: int
    private_repos: int


class GithubUserSchema(OAuthUserSchema):
    login: str
    id: int
    user_view_type: str | None = None
    node_id: str
    avatar_url: str
    gravatar_id: str | None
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
    notification_email: str | None = None
    hireable: bool | None
    bio: str | None
    twitter_username: str | None = None
    public_repos: int
    public_gists: int
    followers: int
    following: int
    created_at: str
    updated_at: str
    private_gists: int | None = None
    total_private_repos: int | None = None
    owned_private_repos: int | None = None
    disk_usage: int | None = None
    collaborators: int | None = None


class PrivateGithubUserSchema(GithubUserSchema):
    two_factor_authentication: bool
    plan: GithubPlan | None = None
    business_plus: bool | None = None
    ldap_dn: str | None = None
