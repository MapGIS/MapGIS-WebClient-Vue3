<template>
  <h4>MapGIS字体图标</h4>
  <mapgis-ui-icon-identity :icon="mapgisIcon" :width="128" :height="128"></mapgis-ui-icon-identity>
  <h4>SVG图标</h4>
  <mapgis-ui-icon-identity :icon="svgIcon" :width="128" :height="128"></mapgis-ui-icon-identity>
  <h4>Base64图标</h4>
  <mapgis-ui-icon-identity :icon="base64Icon" :width="64" :height="64"></mapgis-ui-icon-identity>
  <h4>基于URL的图标</h4>
  <mapgis-ui-icon-identity :icon="imgUrl"></mapgis-ui-icon-identity>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const mapgisIcon = ref('mapgis-home')

const svgIcon = ref(
  '<svg t="1708765471673" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="5864" width="32" height="32"><path d="M858.5 763.6c-18.9-44.8-46.1-85-80.6-119.5-34.5-34.5-74.7-61.6-119.5-80.6-0.4-0.2-0.8-0.3-1.2-0.5C719.5 518 760 444.7 760 362c0-137-111-248-248-248S264 225 264 362c0 82.7 40.5 156 102.8 201.1-0.4 0.2-0.8 0.3-1.2 0.5-44.8 18.9-85 46-119.5 80.6-34.5 34.5-61.6 74.7-80.6 119.5C146.9 807.5 137 854 136 901.8c-0.1 4.5 3.5 8.2 8 8.2h60c4.4 0 7.9-3.5 8-7.8 2-77.2 33-149.5 87.8-204.3 56.7-56.7 132-87.9 212.2-87.9s155.5 31.2 212.2 87.9C779 752.7 810 825 812 902.2c0.1 4.4 3.6 7.8 8 7.8h60c4.5 0 8.1-3.7 8-8.2-1-47.8-10.9-94.3-29.5-138.2zM512 534c-45.9 0-89.1-17.9-121.6-50.4S340 407.9 340 362c0-45.9 17.9-89.1 50.4-121.6S466.1 190 512 190s89.1 17.9 121.6 50.4S684 316.1 684 362c0 45.9-17.9 89.1-50.4 121.6S557.9 534 512 534z" p-id="5865"></path></svg>'
)

const base64Icon = ref(
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAMAAACdt4HsAAAAjVBMVEUAAADqQzXqQzX75uL3vrr3trL3sq7qQzXzj4fzpp7/////ZzHqPzX75ub3urLzl4/ve2/va1/vY1fzoprqQzXqmpP70tLzj4fqPz/vf3P/+/v3pp7qT0PvRzX73t7vV0vvc2vzg3vqQzX3zsr71tL3rqbvW0/3wr7zqqLzh38AAAAAAAAAAAAAAAAAAAC6jV+NAAAAL3RSTlMANW+Tws7aQ57z/whj//////////+H//8Oyv///yD/////T67z////d64GCA4WHLb/N5UAAAKPSURBVHgBndaHkuowDAVQUVK4waQJLwQ2EHr//897o9fWIQ6GnKkU3dHIFoFa9fqDoef73nDQ79HHgnAEwygM6APR2AOgJnGSZlmaxBMFwBtH9KaeB6g8Y0OWK8Dr0TuiqYb64oYvBT2NyGk2R7FYssVyUWA+I4dvHyrlFqmC/+2sL1fcalU6EqI5yiW/sCwxj6hdCCX1rxIUQmoV6CJlh7TQAbWIfMTslMOPyK6Pkp+t1/ysRL+1gYqfac3PqrYWNpYGEiCxtLAhm61lAiUsqTG2ZBHtsGp2C6BqXCeMImoKUNoagPXtwHoGe645rBcQWKwPXLO3nsPAGEG1P5YFDEV53FfGEAa2GRrzzhQaVGacjW2KQ6RG+6pRfzBuF4bU5CGtL66pvuQpPGsH69raaRi0LKmjA5lBM8Gsd8xATqFmgv8mLBqn4LgHpTEByz1w38QC/xXv3MRoVN+FDKIsITI2HGQX3NtYSXnFXElE5dpGsYFiw0LKhUQs2KCwIav6L9K+YmM3aq35ZDeWFtwUxmQXeYjZKYYXUYsARcYOmTwXWoUo2aFESO1mPib80gT+jF7o7V6PIcauRy9tNCpuVUFvyOGEomqtL9Anp2lbgtRPiTonuOuNBNj+pcFRbzhpxM356z69rS8JnevFWOOr3r9ubpArwVxnd33DyVisrMCJWrkXa2lfIJeZh5xZ5PBm1EFPFyupXxW6R52cpQVp4EzdBFASoBBQN5cRDiyPkUu38st1C3mwYHu9XLqUX29TGUKO6e36eYTU38Y4Mh8xvt1u18vn9fd7T2O/h+7d7+6ERsDtdn88+hrQ/cejc8AjCMPg0TlAEkSXAEmQiD+kvssUDa56+0UQUnt9eQ1+ARJSn9uOntYqAAAAAElFTkSuQmCC'
)

const imgUrl = ref(`${import.meta.env.BASE_URL}logo.png`)
</script>

<style lang="less" scoped>
h4 {
  margin: 0px 0px 16px;
}
.mapgis-ui-icon-identity {
  margin-bottom: 16px;
}
</style>
