{{- /* <!-- rumdl-disable --> */ -}}
{{- .Title | replaceRE "\n" " " | printf "# %s\n" -}}
{{- .RawContent -}}
{{- if .IsSection }}
{{- $pages := cond (eq (.Param "listScope" | default "section") "site") site.RegularPages .Pages }}

## Contents of This Section (Auto Generated)
{{ range $pages }}
	{{- with .OutputFormats.Get "markdown" }}
- {{ .Permalink }}
	{{- end }}
{{- end }}
{{- else if not .IsHome }}

## Ancestors of This Page (Auto Generated)
{{ range .Ancestors }}
	{{- if not .IsHome }}
		{{- with .OutputFormats.Get "markdown" }}
- {{ .Permalink }}
		{{- end }}
	{{- end }}
{{- end }}
{{- end -}}
