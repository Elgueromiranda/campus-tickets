resource "cloudflare_ruleset" "terraform_managed_resource_f758da77917240cdbd1c7d879dc40685_0" {
  kind    = "zone"
  name    = "default"
  phase   = "http_request_cache_settings"
  zone_id = "2528f5f6d37502109c6fa30437b432c3"
  rules {
    action = "set_cache_settings"
    action_parameters {
      cache = true
      edge_ttl {
        default = 7200
        mode    = "override_origin"
      }
    }
    description = "Cache API and HTML Routes"
    enabled     = true
    expression  = "(http.request.full_uri wildcard r\"https://*eliasmiranda.me/api/*\")"
  }
}

