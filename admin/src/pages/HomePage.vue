<script setup lang="ts">
import { Button } from '../components/ui/button';
import { useCounterStore } from '../stores/counter';

const counter = useCounterStore()

</script>

<template>
	<div>
		Home Page
	</div>
	<div>
	    <Button @click="counter.decrement" >-</Button>
		{{ counter.count }}
	    <Button @click="counter.increment">+</Button>
	</div>
</template>

<style lang="css" scoped>

</style>
